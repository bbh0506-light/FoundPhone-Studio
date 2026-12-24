import { useEffect, useRef, useState } from "react";
import { Mic, Phone, PhoneOff, Send, Volume2, MicOff } from "lucide-react";
import { callLines } from "../callVoice";
import { pickVoiceReply } from "../voiceReply";
import { chatPhotoPool } from "../photoPool";
import { Header, Tabs, type Props } from "./shared";

// Dial 0506 or tap 伯贤 in contacts to connect. In-call she speaks (Web
// Speech API, zh-CN) or types; he answers with a keyword-matched voice
// line from the pool (static site: no live AI, replies are pre-generated
// in her Fish Audio default voice).

type Turn = { who: "me" | "him"; text: string; sub?: string };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function PhoneSkin(p: Props) {
  const [tab, setTab] = useState("拨号键盘");
  const [digits, setDigits] = useState("");
  const [state, setState] = useState<"idle" | "calling" | "connected" | "noanswer">("idle");
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [typed, setTyped] = useState("");
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recentRef = useRef<string[]>([]);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (state !== "connected") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const play = (src: string) => {
    audioRef.current?.pause();
    const a = new Audio(src);
    a.volume = speaker ? 1 : 0.9;
    audioRef.current = a;
    void a.play().catch(() => undefined);
  };

  const connect = () => {
    setState("calling");
    setSeconds(0);
    setTurns([]);
    setNotice("");
    setTimeout(() => {
      setState("connected");
      const greet = callLines[0];
      setTurns([{ who: "him", text: greet.korean, sub: greet.translation }]);
      play(greet.audio);
    }, 1400);
  };

  const dial = () => {
    if (digits === "0506") connect();
    else {
      setState("calling");
      setTimeout(() => setState("noanswer"), 2200);
    }
  };

  const hangUp = () => {
    if (state === "connected") {
      const bye = callLines[3];
      setTurns((t) => [...t, { who: "him", text: bye.korean, sub: bye.translation }]);
      play(bye.audio);
      setTimeout(() => setState("idle"), 2600);
    } else setState("idle");
    recogRef.current?.stop();
    setListening(false);
  };

  const replyTo = (text: string) => {
    const clean = text.trim();
    if (!clean || state !== "connected") return;
    setTurns((t) => [...t, { who: "me", text: clean }]);
    const reply = pickVoiceReply([clean], recentRef.current);
    recentRef.current = [...recentRef.current.slice(-4), reply.id];
    setTimeout(() => {
      setTurns((t) => [
        ...t,
        {
          who: "him",
          text: `${reply.korean} ${reply.follow}`,
          sub: `${reply.translation} ${reply.followTranslation}`,
        },
      ]);
      play(reply.audio);
    }, 700);
  };

  const listen = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setNotice("这个浏览器不支持语音识别，打字跟他说也可以");
      return;
    }
    const recog = new Ctor();
    recog.lang = "zh-CN";
    recog.interimResults = false;
    recog.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      if (text) replyTo(text);
    };
    recog.onerror = () => {
      setListening(false);
      setNotice("没听清，再说一次或者打字吧");
    };
    recog.onend = () => setListening(false);
    recogRef.current = recog;
    setListening(true);
    setNotice("在听你说话…说完他就回你");
    try {
      recog.start();
    } catch {
      setListening(false);
    }
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  if (state !== "idle") {
    return (
      <div className="catalog-skin native-phone call-screen">
        <div className="call-head">
          <img className="call-avatar" src={chatPhotoPool[0]?.src} alt="伯贤" />
          <strong>伯贤</strong>
          <small>
            {state === "calling"
              ? "正在呼叫…"
              : state === "noanswer"
                ? "无人接听"
                : `${mm}:${ss}`}
          </small>
        </div>
        <div className="call-turns">
          {turns.map((t, i) => (
            <div key={i} className={`call-turn ${t.who}`}>
              <p>{t.text}</p>
              {t.sub && <small>{t.sub}</small>}
            </div>
          ))}
          {notice && <p className="call-notice">{notice}</p>}
        </div>
        {state === "connected" && (
          <>
            <div className="call-actions">
              <button onClick={() => setMuted((v) => !v)} aria-label="静音">
                <MicOff size={22} />
                <span>{muted ? "已静音" : "静音"}</span>
              </button>
              <button onClick={listen} aria-label="说话" className={listening ? "on" : ""}>
                <Mic size={22} />
                <span>{listening ? "在听…" : "说话"}</span>
              </button>
              <button onClick={() => setSpeaker((v) => !v)} aria-label="免提">
                <Volume2 size={22} />
                <span>{speaker ? "免提开" : "免提"}</span>
              </button>
            </div>
            <form
              className="call-type"
              onSubmit={(e) => {
                e.preventDefault();
                replyTo(typed);
                setTyped("");
              }}
            >
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="打字跟他说一句…"
                aria-label="打字跟他说"
              />
              <button aria-label="发送">
                <Send size={18} />
              </button>
            </form>
          </>
        )}
        <button className="call-hangup" onClick={hangUp} aria-label="挂断">
          <PhoneOff size={26} />
        </button>
      </div>
    );
  }

  return (
    <div className="catalog-skin native-phone">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>{tab}</h1>
        {tab === "拨号键盘" ? (
          <div className="dialer">
            <output>{digits || "输入号码"}</output>
            <div>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                (k) => (
                  <button key={k} onClick={() => setDigits((s) => s + k)}>
                    {k}
                    <small>
                      {
                        (
                          {
                            "2": "ABC",
                            "3": "DEF",
                            "4": "GHI",
                            "5": "JKL",
                            "6": "MNO",
                            "7": "PQRS",
                            "8": "TUV",
                            "9": "WXYZ",
                          } as Record<string, string>
                        )[k]
                      }
                    </small>
                  </button>
                ),
              )}
            </div>
            <button
              className="dial-call"
              disabled={!digits}
              aria-label="拨打"
              onClick={dial}
            >
              <Phone size={24} />
            </button>
            <button onClick={() => setDigits((s) => s.slice(0, -1))}>
              删除
            </button>
            <p className="call-hint">拨 0506 就能打通伯贤</p>
          </div>
        ) : tab === "通讯录" ? (
          <>
            <button className="call-row" onClick={connect}>
              <img className="call-contact-avatar" src={chatPhotoPool[0]?.src} alt="" />
              <span>
                <strong>伯贤</strong>
                <small>0506 · 点这里拨打</small>
              </span>
              <Phone size={18} />
            </button>
            <button className="call-row" onClick={() => p.onItem(p.items[0])}>
              <span>
                <strong>爱丽</strong>
                <small>属于伯贤的爱丽</small>
              </span>
            </button>
          </>
        ) : (
          <>
            <button className="call-row" onClick={connect}>
              <Phone size={17} />
              <span>
                <strong>伯贤</strong>
                <small>0506 · 通话记录</small>
              </span>
              <time>10-25</time>
            </button>
          </>
        )}
      </div>
      <Tabs
        tabs={["最近通话", "通讯录", "拨号键盘"]}
        value={tab}
        set={setTab}
      />
    </div>
  );
}

export function ContactsSkin(p: Props) {
  return (
    <div className="catalog-skin native-phone">
      <Header p={p} />
      <div className="catalog-scroll">
        <h1>通讯录</h1>
        <div className="call-row">
          <img className="call-contact-avatar" src={chatPhotoPool[0]?.src} alt="" />
          <span>
            <strong>伯贤</strong>
            <small>0506</small>
          </span>
        </div>
        <div className="call-row">
          <span>
            <strong>爱丽</strong>
            <small>属于伯贤的爱丽</small>
          </span>
        </div>
      </div>
    </div>
  );
}
