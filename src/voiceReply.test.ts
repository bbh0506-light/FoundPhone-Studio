import { describe, expect, it } from "vitest";
import { matchCategory, pickVoiceReply, wantsPhoto } from "./voiceReply";
import { voiceReplyPool } from "./voiceReplyPool";

describe("voice reply pool", () => {
  it("has 16 entries covering every category with audio and translation", () => {
    expect(voiceReplyPool).toHaveLength(16);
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
    expect(total).toBeLessThan(600_000);
  });

  it("matches typical inputs to the right category", () => {
    expect(matchCategory(["想你了"])).toBe("miss");
    expect(matchCategory(["哥哥我肚子疼"])).toBe("pain");
    expect(matchCategory(["晚安"])).toBe("sleep");
    expect(matchCategory(["今天天气不错随便聊聊"])).toBe("generic");
    expect(matchCategory(["你好呀", "在吗"])).toBe("greeting");
    expect(matchCategory(["我不开心想哭"])).toBe("sad");
    expect(matchCategory(["吃饭了吗"])).toBe("eat");
    expect(matchCategory(["보고싶어 오빠"])).toBe("miss");
  });

  it("detects photo requests", () => {
    expect(wantsPhoto(["发照片给我看看"])).toBe(true);
    expect(wantsPhoto(["셀카 보여줘"])).toBe(true);
    expect(wantsPhoto(["想你了"])).toBe(false);
  });

  it("scans all unanswered messages and rotates generic replies", () => {
    expect(pickVoiceReply(["嗯", "我好累刚下班"]).category).toBe("tired");
    const first = pickVoiceReply(["随便一句话"]);
    const second = pickVoiceReply(["又一句话"], [first.id]);
    expect(second.category).toBe("generic");
    expect(second.id).not.toBe(first.id);
  });
});
