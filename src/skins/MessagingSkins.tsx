import { QQThread } from "./QQThread";
import { NativeComposer } from "../DeviceSystem";
import {
  ArrowLeft,
  CheckCheck,
  Compass,
  Hash,
  Languages,
  Menu,
  MessageCircle,
  Mic,
  Phone,
  Plus,
  Search,
  Send,
  Smile,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { makeItem, type Item } from "../schema";
import { useVoiceChat } from "../voiceReply";
import { useSkinState } from "../skinState";
import {
  Add,
  Avatar,
  Empty,
  groupItems,
  Header,
  Media,
  meta,
  SearchBox,
  Tabs,
  useContent,
  VoiceBubble,
  type Props,
} from "./shared";
function Bubbles({
  p,
  items,
  className = "",
}: {
  p: Props;
  items: Item[];
  className?: string;
}) {
  return (
    <div className={`catalog-bubbles ${className}`}>
      <time className="bubble-date">{items[0]?.time.slice(0, 10)}</time>
      {items.map((i) => (
        <div
          className={`catalog-message ${i.outgoing ? "outgoing" : ""}`}
          key={i.id}
        >
          <button onClick={() => (p.creator ? p.onItem(i) : p.onRead(i.id))}>
            {["image", "video", "audio"].includes(i.kind) ? (
              <Media item={i} />
            ) : (
              i.body
            )}
            <small>
              {i.time.slice(-5)}
              {i.read && <CheckCheck size={10} />}
            </small>
          </button>
        </div>
      ))}
    </div>
  );
}
function Composer({ p }: { p: Props }) {
  return (
    <div className="catalog-composer">
      <Plus size={19} />
      <NativeComposer creator={p.creator} onAdd={p.onAdd} />

      <Smile size={20} />
      <Mic size={18} />
    </div>
  );
}
function ChatRows({
  p,
  items,
  round = true,
}: {
  p: Props;
  items: Item[];
  round?: boolean;
}) {
  const names = [...new Set(items.map((i) => i.title))];
  return (
    <>
      {names.map((name) => {
        const last = items.filter((i) => i.title === name).at(-1)!;
        return (
          <button
            className="catalog-chat"
            key={name}
            onClick={() => {
              p.onThread(name);
              p.onRead(name);
            }}
          >
            <Avatar name={name} src={last.avatar} round={round} />
            <span>
              <strong>{name}</strong>
              <p>{last.body}</p>
            </span>
            <time>{last.time.slice(-5)}</time>
          </button>
        );
      })}
      <Empty items={items} />
    </>
  );
}
export function MessagesSkin(p: Props) {
  const { q, setQ, items } = useContent(p, "信息");
  const [unread, setUnread] = useState(false);
  return (
    <div className="catalog-skin native-messages">
      <Header
        p={{ ...p, onBack: () => (p.thread ? p.onThread("") : p.onBack()) }}
      />
      <div className="message-heading">
        <h1>{p.thread || "信息"}</h1>
        {!p.thread && (
          <button onClick={() => setUnread(!unread)}>
            {unread ? "全部" : "未读"}
          </button>
        )}
      </div>
      {p.thread ? (
        <>
          <Bubbles
            p={p}
            items={items.filter((i) => i.title === p.thread)}
            className="sms-bubbles"
          />
          <Composer p={p} />
        </>
      ) : (
        <div className="catalog-scroll">
          <SearchBox value={q} set={setQ} />
          <ChatRows
            p={p}
            items={unread ? items.filter((i) => !i.read) : items}
          />
        </div>
      )}
    </div>
  );
}
export function QQSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "消息");
  const list = items.filter((i) => i.folder !== "空间" && i.kind !== "post");
  return (
    <div className="catalog-skin qq-ui">
      {!p.thread && <Header p={p} />}
      {!p.thread && (
        <div className="qq-profile-bar">
          <Avatar name={p.owner ?? "我"} />
          <div>
            <strong>{p.thread || p.owner || "我的QQ"}</strong>
            <small>QQ</small>
          </div>
        </div>
      )}
      {p.thread ? (
        <QQThread {...p} />
      ) : (
        <>
          <div className="catalog-scroll">
            <SearchBox value={q} set={setQ} />
            {tab === "消息" ? (
              <ChatRows p={p} items={list} />
            ) : tab === "联系人" ? (
              <>
                {[...new Set(list.map((i) => i.sender))].map((s) => (
                  <button
                    key={s}
                    className="qq-contact"
                    onClick={() => {
                      const i = list.find((i) => i.sender === s);
                      if (i) p.onThread(i.title);
                    }}
                  >
                    <Avatar name={s} />
                    {s}
                  </button>
                ))}
              </>
            ) : (
              <div className="qq-space">
                <h2>好友动态</h2>
                {items
                  .filter((i) => i.folder === "空间" || i.kind === "post")
                  .map((i) => (
                    <button key={i.id} onClick={() => p.onItem(i)}>
                      <Avatar name={i.sender} src={i.avatar} />
                      <strong>{i.sender}</strong>
                      <p>{i.body}</p>
                      {i.media && <Media item={i} />}
                      <small>{i.time}</small>
                    </button>
                  ))}
                <Add p={p} label="添加空间动态" />
              </div>
            )}
          </div>
          <Tabs
            tabs={["消息", "联系人", "空间"]}
            value={tab}
            set={setTab}
            icons={[<MessageCircle />, <Users />, <Compass />]}
          />
        </>
      )}
    </div>
  );
}
export function TelegramSkin(p: Props) {
  const { q, setQ, items } = useContent(p, "全部");
  const [folder, setFolder] = useState("全部");
  const folders = ["全部", ...groupItems(items).filter((f) => f !== "未分类")];
  const list =
    folder === "全部" ? items : items.filter((i) => i.folder === folder);
  return (
    <div className="catalog-skin telegram-ui">
      <Header
        p={{ ...p, onBack: () => (p.thread ? p.onThread("") : p.onBack()) }}
      />
      {p.thread ? (
        <>
          <div className="telegram-peer">
            <Avatar name={p.thread} />
            <strong>{p.thread}</strong>
            <span>
              {list.filter((i) => i.title === p.thread).length} 条消息
            </span>
          </div>
          <Bubbles
            p={p}
            items={items.filter((i) => i.title === p.thread)}
            className="telegram-bubbles"
          />
          <Composer p={p} />
        </>
      ) : (
        <>
          <div className="telegram-search">
            <SearchBox value={q} set={setQ} />
          </div>
          <div className="telegram-folders">
            {folders.map((f) => (
              <button
                className={folder === f ? "selected" : ""}
                key={f}
                onClick={() => setFolder(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="catalog-scroll">
            <ChatRows p={p} items={list} />
          </div>
          <div className="telegram-footer">
            <Send size={17} />
            聊天 · {list.length} 条记录
          </div>
        </>
      )}
    </div>
  );
}
export function DiscordSkin(p: Props) {
  const { tab, setTab, items } = useContent(p, "频道");
  const servers = [
    ...new Set(items.map((i) => meta(i, "server", "故事服务器"))),
  ];
  const [server, setServer] = useState(""),
    [channel, setChannel] = useState("");
  const current = server || servers[0] || "服务器";
  const list = items.filter((i) => meta(i, "server", "故事服务器") === current);
  const channels = groupItems(list, "general");
  const active = channel || channels[0] || "general";
  const messages = list.filter((i) => (i.folder || "general") === active);
  return (
    <div className="catalog-skin discord-ui">
      <Header p={p} />
      <div className="discord-layout">
        <aside className="discord-servers">
          {servers.map((s) => (
            <button
              aria-label={`服务器${s}`}
              className={s === current ? "selected" : ""}
              key={s}
              onClick={() => {
                setServer(s);
                setChannel("");
                p.onRead(s);
              }}
            >
              {s.slice(0, 2)}
            </button>
          ))}
        </aside>
        <section className="discord-main">
          <div className="discord-server-name">
            <strong>{current}</strong>
            <Hash size={17} />
          </div>
          <div className="discord-channel-tabs">
            {channels.map((c) => (
              <button
                className={c === active ? "selected" : ""}
                key={c}
                onClick={() => {
                  setChannel(c);
                  p.onRead(c);
                }}
              >
                # {c}
              </button>
            ))}
          </div>
          <div className="discord-current">
            {tab === "频道" ? (
              <>
                <Hash size={16} />
                {active}
              </>
            ) : (
              <>
                <Users size={16} />
                成员
              </>
            )}
          </div>
          <div className="catalog-scroll">
            {tab === "成员"
              ? [...new Set(list.map((i) => i.sender))].map((s) => (
                  <div key={s} className="discord-member">
                    <Avatar name={s} />
                    <span>
                      {s}
                      <small>
                        {meta(
                          list.find((i) => i.sender === s)!,
                          "status",
                          "虚构成员",
                        )}
                      </small>
                    </span>
                  </div>
                ))
              : messages.map((i) => (
                  <button
                    key={i.id}
                    className="discord-message"
                    onClick={() => p.onItem(i)}
                  >
                    <Avatar name={i.sender} />
                    <div>
                      <strong>{i.sender}</strong>
                      <time>{i.time.slice(-5)}</time>
                      <p>{i.body}</p>
                      {i.media && <Media item={i} />}
                    </div>
                  </button>
                ))}
            <Empty items={list} />
          </div>
          <Add p={p} label={`添加 #${active} 的消息`} />
        </section>
      </div>
      <Tabs
        tabs={["频道", "成员"]}
        value={tab}
        set={setTab}
        icons={[<Hash />, <Users />]}
      />
    </div>
  );
}
export function LineSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "聊天");
  return (
    <div className="catalog-skin line-ui">
      <Header
        p={{ ...p, onBack: () => (p.thread ? p.onThread("") : p.onBack()) }}
      />
      {p.thread ? (
        <>
          <h3 className="line-peer">{p.thread}</h3>
          <Bubbles
            p={p}
            items={items.filter((i) => i.title === p.thread)}
            className="line-bubbles"
          />
          <Composer p={p} />
        </>
      ) : (
        <>
          <div className="catalog-scroll">
            <h1>{tab}</h1>
            <SearchBox value={q} set={setQ} />
            {tab === "聊天" ? (
              <ChatRows p={p} items={items} />
            ) : (
              <>
                <div className="line-owner">
                  <Avatar name={p.owner ?? "我"} />
                  <h2>{p.owner ?? "我"}</h2>
                </div>
                <h4>好友</h4>
                <div className="line-friends">
                  {[...new Set(items.map((i) => i.sender))].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        const i = items.find((i) => i.sender === s);
                        if (i) p.onThread(i.title);
                      }}
                    >
                      <Avatar name={s} />
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <Tabs
            tabs={["好友", "聊天"]}
            value={tab}
            set={setTab}
            icons={[<Users />, <MessageCircle />]}
          />
        </>
      )}
    </div>
  );
}
export function MessengerSkin(p: Props) {
  const { tab, setTab, q, setQ, items } = useContent(p, "聊天");
  return (
    <div className="catalog-skin messenger-ui">
      <Header
        p={{ ...p, onBack: () => (p.thread ? p.onThread("") : p.onBack()) }}
      />
      {p.thread ? (
        <>
          <div className="messenger-peer">
            <Avatar name={p.thread} />
            <strong>{p.thread}</strong>
            <Phone size={18} />
          </div>
          <Bubbles
            p={p}
            items={items.filter((i) => i.title === p.thread)}
            className="messenger-bubbles"
          />
          <Composer p={p} />
        </>
      ) : (
        <>
          <div className="catalog-scroll">
            <h1>{tab}</h1>
            <SearchBox value={q} set={setQ} />
            <div className="messenger-people">
              {[...new Set(items.map((i) => i.sender))].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    const i = items.find((i) => i.sender === s);
                    if (i) p.onThread(i.title);
                  }}
                >
                  <Avatar name={s} />
                  <small>{s}</small>
                </button>
              ))}
            </div>
            {tab === "聊天" ? (
              <ChatRows p={p} items={items} />
            ) : (
              <div className="messenger-contacts">
                {items.map((i) => (
                  <button key={i.id} onClick={() => p.onItem(i)}>
                    <Avatar name={i.sender} />
                    <strong>{i.sender}</strong>
                    <small>{i.title}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Tabs
            tabs={["聊天", "联系人"]}
            value={tab}
            set={setTab}
            icons={[<MessageCircle />, <Users />]}
          />
        </>
      )}
    </div>
  );
}

function frommClock(time: string) {
  const m = time.match(/(\d{1,2}):(\d{2})\s*$/);
  if (!m) return time;
  const h = Number(m[1]);
  return `${h >= 12 ? "PM" : "AM"} ${h % 12 || 12}:${m[2]}`;
}
function frommDate(time: string) {
  const m = time.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : "";
}
export function FrommSkin(p: Props) {
  const [draft, setDraft] = useState("");
  const [sent] = useSkinState<string[]>(p, "sentMessages", []);
  const [vote, setVote] = useSkinState<string>(p, "pollVote", "");
  const [translated, setTranslated] = useState<string[]>([]);
  const [enlarged, setEnlarged] = useState("");
  const voice = useVoiceChat(p, "frommVoiceChat", p.virtualTime || "09:41");
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scroll.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [voice.entries.length, voice.typing]);
  const toggleTranslation = (id: string) =>
    setTranslated((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const title = p.items.find((i) => !i.outgoing)?.sender || "너꺼";
  const send = () => {
    if (!draft.trim()) return;
    voice.send(draft);
    setDraft("");
  };
  let lastDate = "";
  return (
    <div className="catalog-skin fromm-ui">
      <header className="fromm-nav">
        <button aria-label="返回" onClick={p.onBack}>
          <ArrowLeft size={22} />
        </button>
        <strong>{title}</strong>
        <div className="fromm-nav-actions">
          <button aria-label="搜索">
            <Search size={21} />
          </button>
          <button aria-label="菜单">
            <Menu size={21} />
          </button>
        </div>
      </header>
      <div className="fromm-scroll" ref={scroll}>
        {p.items.map((i) => {
          const date = frommDate(i.time);
          const capsule = date && date !== lastDate ? date : "";
          lastDate = date || lastDate;
          const poll = String(i.meta?.poll ?? "")
            .split("|")
            .filter(Boolean);
          return (
            <div key={i.id}>
              {capsule && <div className="fromm-date">{capsule}</div>}
              <div
                className={`fromm-row ${i.outgoing ? "outgoing" : "incoming"}`}
              >
                {!i.outgoing && (
                  <>
                    <span className="fromm-avatar" aria-hidden="true">
                      {i.avatar?.startsWith("data:image/") ? (
                        <img src={i.avatar} alt="" />
                      ) : (
                        "너"
                      )}
                    </span>
                    <div className="fromm-incoming-main">
                      <small className="fromm-name">{i.sender}</small>
                      <div className="fromm-bubble-line">
                        {i.kind === "audio" ? (
                          <div className="fromm-bubble incoming-bubble">
                            <VoiceBubble item={i} />
                          </div>
                        ) : (
                        <button
                          className="fromm-bubble incoming-bubble"
                          onClick={() => {
                            if (i.meta.translation) toggleTranslation(i.id);
                            if (p.creator) p.onItem(i);
                            else p.onRead(i.id);
                          }}
                        >
                          {translated.includes(i.id) && i.meta.translation
                            ? i.meta.translation
                            : i.body}
                          {poll.length > 0 && (
                            <span className="fromm-poll">
                              {poll.map((option) => (
                                <span
                                  key={option}
                                  role="button"
                                  tabIndex={0}
                                  className={vote === option ? "voted" : ""}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setVote(option);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") setVote(option);
                                  }}
                                >
                                  {option}
                                  {vote === option ? " ✓" : ""}
                                </span>
                              ))}
                              <small>{String(i.meta?.pollUntil ?? "")}</small>
                            </span>
                          )}
                        </button>
                        )}
                        <button
                          type="button"
                          className="fromm-translate"
                          aria-label="翻译"
                          onClick={() =>
                            i.meta.translation && toggleTranslation(i.id)
                          }
                        >
                          <Languages size={13} />
                        </button>
                        <time>{frommClock(i.time)}</time>
                      </div>
                    </div>
                  </>
                )}
                {i.outgoing && (
                  <>
                    <time>{frommClock(i.time)}</time>
                    <button
                      className="fromm-bubble outgoing-bubble"
                      onClick={() => (p.creator ? p.onItem(i) : p.onRead(i.id))}
                    >
                      {i.body}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {sent.map((text, n) => (
          <div className="fromm-row outgoing" key={`sent-${n}`}>
            <time>{frommClock(p.virtualTime || "")}</time>
            <div className="fromm-bubble outgoing-bubble">{text}</div>
          </div>
        ))}
        {voice.entries.map((entry, n) => {
          if (entry.type === "me")
            return (
              <div className="fromm-row outgoing" key={`voicechat-${n}`}>
                <time>{frommClock(entry.time)}</time>
                <div className="fromm-bubble outgoing-bubble">{entry.text}</div>
              </div>
            );
          const incoming = p.items.find((i) => !i.outgoing);
          if (entry.type === "photo") {
            const captionId = `voicechat-caption-${n}`;
            return (
              <div key={`voicechat-${n}`}>
                <div className="fromm-row incoming">
                  <span className="fromm-avatar" aria-hidden="true">
                    {incoming?.avatar?.startsWith("data:image/") ? (
                      <img src={incoming.avatar} alt="" />
                    ) : (
                      "너"
                    )}
                  </span>
                  <div className="fromm-incoming-main">
                    <small className="fromm-name">{title}</small>
                    <div className="fromm-bubble-line">
                      <button
                        className="fromm-bubble incoming-bubble"
                        onClick={() => toggleTranslation(captionId)}
                      >
                        {translated.includes(captionId)
                          ? entry.caption.translation
                          : entry.caption.korean}
                      </button>
                      <button
                        type="button"
                        className="fromm-translate"
                        aria-label="翻译"
                        onClick={() => toggleTranslation(captionId)}
                      >
                        <Languages size={13} />
                      </button>
                      <time>{frommClock(entry.time)}</time>
                    </div>
                    <div className="fromm-bubble-line">
                      <button
                        className="chat-photo"
                        aria-label="查看照片"
                        onClick={() => setEnlarged(entry.photo.src)}
                      >
                        <img src={entry.photo.src} alt={entry.photo.label} />
                      </button>
                      <time>{frommClock(entry.time)}</time>
                    </div>
                  </div>
                </div>
              </div>
            );
          }
          const followId = `voicechat-follow-${n}`;
          const voiceItem = makeItem({
            id: `voicechat-voice-${n}-${entry.entry.id}`,
            title,
            body: entry.entry.korean,
            time: entry.time,
            sender: title,
            kind: "audio",
            media: entry.entry.audio,
            meta: {
              duration: entry.entry.duration,
              translation: entry.entry.translation,
            },
          });
          return (
            <div key={`voicechat-${n}`}>
              <div className="fromm-row incoming">
                <span className="fromm-avatar" aria-hidden="true">
                  {incoming?.avatar?.startsWith("data:image/") ? (
                    <img src={incoming.avatar} alt="" />
                  ) : (
                    "너"
                  )}
                </span>
                <div className="fromm-incoming-main">
                  <small className="fromm-name">{title}</small>
                  <div className="fromm-bubble-line">
                    <button
                      className="fromm-bubble incoming-bubble"
                      onClick={() => toggleTranslation(followId)}
                    >
                      {translated.includes(followId)
                        ? entry.entry.followTranslation
                        : entry.entry.follow}
                    </button>
                    <button
                      type="button"
                      className="fromm-translate"
                      aria-label="翻译"
                      onClick={() => toggleTranslation(followId)}
                    >
                      <Languages size={13} />
                    </button>
                    <time>{frommClock(entry.time)}</time>
                  </div>
                  <div className="fromm-bubble-line">
                    <div className="fromm-bubble incoming-bubble">
                      <VoiceBubble item={voiceItem} />
                    </div>
                    <time>{frommClock(entry.time)}</time>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {voice.typing && (
          <div className="fromm-row incoming">
            <div className="fromm-bubble incoming-bubble voice-typing">
              녹음중...
            </div>
          </div>
        )}
        <Empty items={p.items} />
      </div>
      {enlarged && (
        <div
          className="photo-lightbox"
          role="button"
          aria-label="关闭大图"
          onClick={() => setEnlarged("")}
        >
          <img src={enlarged} alt="" />
        </div>
      )}
      <form
        className="fromm-composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          aria-label="发送消息"
          value={draft}
          placeholder="发消息给他"
          onChange={(e) => setDraft(e.target.value)}
        />
        {draft.trim() ? (
          <button type="submit" aria-label="发送" className="fromm-send">
            <Send size={18} />
          </button>
        ) : (
          <Smile size={24} aria-hidden="true" />
        )}
      </form>
    </div>
  );
}
