import { useEffect, useRef, useState } from "react";
import type { SkinProps } from "./AppSkins";
import { useSkinState } from "./skinState";
import { voiceReplyPool, type VoiceReplyEntry } from "./voiceReplyPool";
import { chatPhotoPool, photoCaptions, type ChatPhoto } from "./photoPool";

// Keyword rules in priority order: earlier categories win, so e.g.
// "不开心" hits sad before happy's "开心", "吃蛋糕" hits cake before
// eat, and emotions (pain/sad) beat topics. All unanswered messages are
// scanned together, and every matched topic is kept so the text bubble
// can answer more than one thing she said.
const rules: [string, string[]][] = [
  ["pain", ["肚子疼", "姨妈", "不舒服", "疼", "痛", "배아파", "아파", "생리"]],
  ["sad", ["不开心", "难过", "想哭", "哭", "伤心", "委屈", "울", "슬퍼"]],
  ["sleep", ["晚安", "睡觉", "睡不着", "想睡", "好困", "困了", "잘자", "잠", "졸려"]],
  ["morning", ["早安", "早上好", "早上", "좋은아침", "아침"]],
  ["christmas", ["圣诞", "平安夜", "크리스마스", "메리"]],
  ["live", ["直播", "几点", "十点", "10点", "10시", "열시", "라이브", "22시", "9:00"]],
  ["cake", ["蛋糕", "蜡烛", "케잌", "케이크", "초 불"]],
  ["mic", ["麦克风", "asmr", "ASMR", "呼吸", "声音", "마이크", "숨소리", "목소리"]],
  ["mukbang", ["吃播", "宵夜", "脸肿", "肿", "먹방", "야식", "퉁퉁"]],
  ["gift", ["礼物", "打包", "선물", "포장"]],
  ["date", ["约会", "见面", "데이트", "만나자", "약속"]],
  ["shower", ["洗澡", "샤워"]],
  ["drive", ["开车", "驾驶", "운전"]],
  ["cold", ["冷", "热", "天气", "下雪", "춥", "덥", "날씨", "눈"]],
  ["photo", ["照片", "发图", "看看你", "自拍", "셀카", "사진", "보여줘"]],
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

// Short topic phrases appended to the text bubble when she mentioned a
// second topic, so the reply visibly answers that too.
const topicPhrases: Record<string, [string, string]> = {
  christmas: ["메리 크리스마스❤️", "圣诞快乐❤️"],
  live: ["열시 라이브 기억해!", "记住十点直播!"],
  cake: ["케잌도하고~~~", "还做蛋糕~~~"],
  mic: ["마이크로 잘 들리게 ㅎㅎ", "用麦克风听得更清楚 ㅎㅎ"],
  mukbang: ["먹방도 하자!", "也吃播吧!"],
  gift: ["선물은 나야!", "礼物就是我!"],
  date: ["나랑 데이트!!!", "和我约会!!!"],
  shower: ["샤워는 종일!? ㅎㅎ", "洗澡整天!? ㅎㅎ"],
  drive: ["운전 조심해!!!", "开车小心!!!"],
  cold: ["따뜻하게 입어 ㅜㅜ", "穿暖和点 ㅜㅜ"],
  photo: ["사진 보냈어!!!", "照片发啦!!!"],
  miss: ["보고싶어 ㅜㅜ", "想你 ㅜㅜ"],
  love: ["사랑해❤️", "爱你❤️"],
  eat: ["밥먹었어??", "吃饭了吗??"],
  play: ["놀자놀자!!!", "玩吧玩吧!!!"],
  happy: ["ㅎㅎㅎ", "ㅎㅎㅎ"],
};

export function matchedCategories(texts: string[]): string[] {
  const joined = texts.join(" ").toLowerCase();
  return rules
    .filter(([, keywords]) => keywords.some((k) => joined.includes(k)))
    .map(([category]) => category);
}

export function matchCategory(texts: string[]): string {
  return matchedCategories(texts)[0] ?? "generic";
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
        const [id, extraKo, extraZh] = value.split("~");
        const found = voiceReplyPool.find((e) => e.id === id);
        if (found) {
          const entry =
            extraKo && extraZh
              ? {
                  ...found,
                  follow: `${found.follow} ${extraKo}`,
                  followTranslation: `${found.followTranslation} ${extraZh}`,
                }
              : found;
          out.push({ type, entry, time });
        }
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
      // If she mentioned a second topic, append a phrase answering it
      // to the text bubble (stored after "~" in the log value).
      const second = matchedCategories(texts).find(
        (c) => c !== reply.category && topicPhrases[c],
      );
      const value = second
        ? `${reply.id}~${topicPhrases[second][0]}~${topicPhrases[second][1]}`
        : reply.id;
      const next = [...logRef.current, JSON.stringify(["voice", value, time])];
      // Photos only when she asks for one; he never sends one on his own.
      if (wantsPhoto(texts)) next.push(photoLine(next));
      commit(next);
      setTyping(false);
    }, 1200);
  };
  return { entries: parseLog(log), typing, send };
}
