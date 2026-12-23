import { useEffect, useRef, useState } from "react";
import type { SkinProps } from "./AppSkins";
import { useSkinState } from "./skinState";
import { voiceReplyPool, type VoiceReplyEntry } from "./voiceReplyPool";
import { chatPhotoPool, photoCaptions, type ChatPhoto } from "./photoPool";

// Keyword rules in priority order: earlier categories win, so e.g.
// "不开心" hits sad before happy's "开心", and "哥哥想你了" hits miss
// before greeting's "哥哥". All unanswered messages are scanned together.
const rules: [string, string[]][] = [
  ["pain", ["肚子疼", "姨妈", "不舒服", "疼", "痛", "배아파", "아파", "생리"]],
  ["sad", ["不开心", "难过", "想哭", "哭", "伤心", "委屈", "울", "슬퍼"]],
  ["sleep", ["晚安", "睡觉", "睡不着", "想睡", "好困", "困了", "잘자", "잠", "졸려"]],
  ["morning", ["早安", "早上好", "早上", "좋은아침", "아침"]],
  ["miss", ["想你", "想我", "보고싶", "그리워"]],
  ["love", ["爱你", "喜欢你", "亲亲", "抱抱", "사랑", "뽀뽀", "안아"]],
  ["eat", ["吃饭", "饿", "吃", "밥", "배고파", "먹"]],
  ["tired", ["累", "忙", "下班", "回家", "加班", "피곤", "바빠", "퇴근"]],
  ["play", ["玩", "游戏", "无聊", "놀자", "게임", "심심"]],
  ["happy", ["开心", "高兴", "哈哈", "嘿嘿", "기뻐", "행복", "ㅋㅋ"]],
  [
    "greeting",
    ["你好", "在吗", "哥哥", "哈喽", "在干嘛", "在干什么", "안녕", "오빠", "모하고", "뭐해"],
  ],
  ["question", ["吗", "？", "?", "왜", "어떻게"]],
];

export function matchCategory(texts: string[]): string {
  const joined = texts.join(" ").toLowerCase();
  for (const [category, keywords] of rules)
    if (keywords.some((k) => joined.includes(k))) return category;
  return "generic";
}

export function pickVoiceReply(
  texts: string[],
  recentIds: string[] = [],
): VoiceReplyEntry {
  const category = matchCategory(texts);
  const candidates = voiceReplyPool.filter((e) => e.category === category);
  const pool = candidates.length ? candidates : voiceReplyPool;
  return pool.find((e) => !recentIds.includes(e.id)) ?? pool[0];
}

export type VoiceChatEntry =
  | { type: "me"; text: string; time: string }
  | { type: "voice"; entry: VoiceReplyEntry; time: string }
  | {
      type: "photo";
      photo: ChatPhoto;
      caption: { korean: string; translation: string };
      time: string;
    };

const photoKeywords = ["照片", "发图", "看看你", "自拍", "셀카", "사진", "보여줘"];
export const wantsPhoto = (texts: string[]) =>
  texts.some((t) => photoKeywords.some((k) => t.includes(k)));

function parseLog(raw: string[]): VoiceChatEntry[] {
  const out: VoiceChatEntry[] = [];
  for (const line of raw) {
    try {
      const v: unknown = JSON.parse(line);
      if (!Array.isArray(v) || v.length !== 3) continue;
      const [type, value, time] = v as string[];
      if (type === "me") out.push({ type, text: value, time });
      else if (type === "voice") {
        const entry = voiceReplyPool.find((e) => e.id === value);
        if (entry) out.push({ type, entry, time });
      } else if (type === "photo") {
        const [photoId, captionIndex] = value.split("|");
        const photo = chatPhotoPool.find((e) => e.id === photoId);
        if (photo)
          out.push({
            type,
            photo,
            caption:
              photoCaptions[Number(captionIndex) % photoCaptions.length],
            time,
          });
      }
    } catch {
      // skip malformed saved entries
    }
  }
  return out;
}

/**
 * Free-send chat with voice replies. The user can send several messages in
 * a row; after a short pause he answers once with a voice bubble chosen by
 * scanning every unanswered message. Log persists via skin state (save).
 */
export function useVoiceChat(
  p: Pick<SkinProps, "ui" | "onUi">,
  key: string,
  time: string,
) {
  const [log, setLog] = useSkinState<string[]>(p, key, []);
  const [typing, setTyping] = useState(false);
  const logRef = useRef(log);
  const pending = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    logRef.current = log;
  }, [log]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const commit = (next: string[]) => {
    logRef.current = next;
    setLog(next);
  };
  const photoLine = (base: string[]) => {
    const sent = parseLog(base).filter((e) => e.type === "photo").length;
    const photo = chatPhotoPool[sent % chatPhotoPool.length];
    return JSON.stringify(["photo", `${photo.id}|${sent}`, time]);
  };
  // He proactively sends a photo a few seconds after first entering the
  // chat; once it is in the persisted log it never repeats on re-entry.
  useEffect(() => {
    if (parseLog(logRef.current).some((e) => e.type === "photo")) return;
    const t = setTimeout(() => {
      if (parseLog(logRef.current).some((e) => e.type === "photo")) return;
      commit([...logRef.current, photoLine(logRef.current)]);
    }, 4000);
    return () => clearTimeout(t);
  }, []);
  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    commit([...logRef.current, JSON.stringify(["me", text, time])]);
    pending.current.push(text);
    setTyping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const texts = pending.current;
      pending.current = [];
      const recent = parseLog(logRef.current)
        .filter((e) => e.type === "voice")
        .slice(-4)
        .map((e) => (e.type === "voice" ? e.entry.id : ""));
      const reply = pickVoiceReply(texts, recent);
      const next = [
        ...logRef.current,
        JSON.stringify(["voice", reply.id, time]),
      ];
      // Photo on request, otherwise one every third voice reply.
      const voiceCount = parseLog(next).filter(
        (e) => e.type === "voice",
      ).length;
      if (wantsPhoto(texts) || voiceCount % 3 === 0)
        next.push(photoLine(next));
      commit(next);
      setTyping(false);
    }, 1200);
  };
  return { entries: parseLog(log), typing, send };
}
