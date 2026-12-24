import { describe, expect, it } from "vitest";
import {
  matchCategory,
  matchedCategories,
  pickVoiceReply,
  wantsPhoto,
} from "./voiceReply";
import { voiceReplyPool } from "./voiceReplyPool";

describe("voice reply pool", () => {
  it("has 27 entries covering every category with audio and translation", () => {
    expect(voiceReplyPool).toHaveLength(27);
    const categories = new Set(voiceReplyPool.map((e) => e.category));
    for (const c of [
      "greeting",
      "miss",
      "love",
      "eat",
      "tired",
      "pain",
      "sleep",
      "morning",
      "play",
      "happy",
      "sad",
      "question",
      "generic",
      "christmas",
      "live",
      "cake",
      "mic",
      "mukbang",
      "gift",
      "date",
      "cold",
      "shower",
      "drive",
      "photo",
    ])
      expect(categories.has(c)).toBe(true);
    expect(
      voiceReplyPool.filter((e) => e.category === "generic").length,
    ).toBeGreaterThanOrEqual(3);
    for (const e of voiceReplyPool) {
      expect(e.audio.startsWith("data:audio/mpeg;base64,")).toBe(true);
      expect(e.translation.length).toBeGreaterThan(0);
      expect(e.follow.length).toBeGreaterThan(0);
      expect(e.followTranslation.length).toBeGreaterThan(0);
    }
    const total = voiceReplyPool.reduce((n, e) => n + e.audio.length, 0);
    expect(total).toBeLessThan(900_000);
  });

  it("matches typical inputs to the right category", () => {
    expect(matchCategory(["想你了"])).toBe("miss");
    expect(matchCategory(["哥哥我肚子疼"])).toBe("pain");
    expect(matchCategory(["晚安"])).toBe("sleep");
    expect(matchCategory(["随便聊聊吧"])).toBe("generic");
    expect(matchCategory(["你好呀", "在吗"])).toBe("greeting");
    expect(matchCategory(["我不开心想哭"])).toBe("sad");
    expect(matchCategory(["吃饭了吗"])).toBe("eat");
    expect(matchCategory(["보고싶어 오빠"])).toBe("miss");
    expect(matchCategory(["圣诞节快乐"])).toBe("christmas");
    expect(matchCategory(["直播几点开始"])).toBe("live");
    expect(matchCategory(["还做蛋糕呀"])).toBe("cake");
    expect(matchCategory(["麦克风的声音好清楚"])).toBe("mic");
    expect(matchCategory(["吃播吃什么宵夜"])).toBe("mukbang");
    expect(matchCategory(["圣诞礼物是什么"])).toBe("christmas");
    expect(matchCategory(["把自己打包成礼物送过来"])).toBe("gift");
    expect(matchCategory(["洗澡也用麦克风"])).toBe("mic");
    expect(matchCategory(["开车小心点"])).toBe("drive");
    expect(matchCategory(["今天好冷"])).toBe("cold");
    expect(matchCategory(["크리스마스 선물은 뭐야"])).toBe("christmas");
  });

  it("combines topics across consecutive messages", () => {
    expect(matchedCategories(["圣诞节", "直播几点", "还做蛋糕"])).toEqual([
      "christmas",
      "live",
      "cake",
    ]);
    expect(pickVoiceReply(["嗯", "直播是十点吗"]).category).toBe("live");
    // Emotions still win over topics.
    expect(matchCategory(["圣诞节可是我肚子疼"])).toBe("pain");
  });

  it("detects photo requests", () => {
    expect(wantsPhoto(["发照片给我看看"])).toBe(true);
    expect(wantsPhoto(["셀카 보여줘"])).toBe(true);
    expect(wantsPhoto(["想你了"])).toBe(false);
    // Ordinary chat never triggers a photo on its own.
    expect(wantsPhoto(["圣诞快乐", "直播几点", "哈哈"])).toBe(false);
  });

  it("scans all unanswered messages and rotates generic replies", () => {
    expect(pickVoiceReply(["嗯", "我好累刚下班"]).category).toBe("tired");
    const first = pickVoiceReply(["随便一句话"]);
    const second = pickVoiceReply(["又一句话"], [first.id]);
    expect(second.category).toBe("generic");
    expect(second.id).not.toBe(first.id);
  });
});
