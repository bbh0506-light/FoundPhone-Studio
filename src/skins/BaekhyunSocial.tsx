import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Bookmark,
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  Clapperboard,
  Grid3X3,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Navigation,
  MoreHorizontal,
  Plus,
  Repeat2,
  Search,
  Send,
  Share,
  Star,
  SquarePlay,
  UserPlus,
  X,
} from "lucide-react";
import { useState } from "react";
import { safeMedia, type Item } from "../schema";
import { useSkinState } from "../skinState";
import { meta, type Props } from "./shared";
import "./baekhyun-social.css";

/* Profile skins for the Baekhyun phone story. All artwork is code-drawn;
   post text and counts come from story items (meta fields). */

function Verified() {
  return (
    <BadgeCheck
      className="bh-verified"
      size={17}
      fill="#0095f6"
      color="#000"
      aria-label="已认证"
    />
  );
}

function BBHAvatar({ size = 76 }: { size?: number }) {
  return (
    <span
      className="bh-avatar bh-avatar-bbh"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span>
        <i>B</i>
        <i>.</i>
        <i>B</i>
        <i>.</i>
        <i>H</i>
      </span>
    </span>
  );
}

function DogAvatar({ size = 86 }: { size?: number }) {
  return (
    <span
      className="bh-avatar bh-avatar-dog"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#4a3a30" />
        <rect x="0" width="34" height="100" fill="#6b4a35" />
        <ellipse cx="58" cy="56" rx="27" ry="34" fill="#f7f3ec" />
        <ellipse cx="40" cy="34" rx="10" ry="16" fill="#efe7da" />
        <ellipse cx="78" cy="34" rx="10" ry="16" fill="#efe7da" />
        <circle cx="50" cy="52" r="3.4" fill="#222" />
        <circle cx="68" cy="52" r="3.4" fill="#222" />
        <ellipse cx="59" cy="64" rx="5" ry="4" fill="#222" />
        <path
          d="M59 68q0 6-7 6M59 68q0 6 7 6"
          fill="none"
          stroke="#8a7a6a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function XAvatar({ size = 76 }: { size?: number }) {
  return (
    <span
      className="bh-avatar bh-avatar-x"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="50" fill="#9a9a9a" />
        <path
          d="M50 0v100M8 18l84 64M92 18L8 82"
          stroke="#555"
          strokeWidth="3"
        />
        <circle cx="50" cy="50" r="49" fill="none" stroke="#000" strokeWidth="3" />
      </svg>
    </span>
  );
}

function useLiked(p: Props, key: string) {
  const [liked, setLiked] = useSkinState<string[]>(p, key, []);
  const toggle = (id: string) =>
    setLiked(
      liked.includes(id) ? liked.filter((x) => x !== id) : [...liked, id],
    );
  return { liked, toggle };
}

function openItem(p: Props, i: Item) {
  if (p.creator || i.password) p.onItem(i);
  else p.onRead(i.id);
}

export function ThreadsSkin(p: Props) {
  const [tab, setTab] = useState("串文");
  const { liked, toggle } = useLiked(p, "threadsLiked");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter((i) => meta(i, "profile") !== "true");
  return (
    <div className="catalog-skin bh-ui bh-threads">
      <header className="bh-topbar">
        <button aria-label="返回" onClick={p.onBack}>
          <ArrowLeft size={22} />
        </button>
        <div className="bh-top-actions">
          <button aria-label="搜索">
            <Search size={24} />
          </button>
          <button aria-label="通知">
            <Bell size={24} />
          </button>
          <button aria-label="更多">
            <MoreHorizontal size={24} />
          </button>
        </div>
      </header>
      <div className="bh-scroll">
        <section className="bh-profile-head">
          <div>
            <h1>{meta(profile, "displayName", "BaekHyun.")}</h1>
            <p className="bh-handle">
              {meta(profile, "handle", "baekhyunee_exo")} <Verified />
            </p>
          </div>
          <BBHAvatar />
        </section>
        <p className="bh-followers">
          <DogAvatar size={22} />{" "}
          {meta(profile, "followers", "110万位粉丝 · 64.6万次近期浏览")}
        </p>
        <div className="bh-actions">
          <button>已关注</button>
          <button>发消息</button>
        </div>
        <nav className="bh-tabs" aria-label="Threads 标签">
          {["串文", "回复", "影音内容", "转发"].map((t) => (
            <button
              key={t}
              className={tab === t ? "on" : ""}
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>
        {tab === "串文" &&
          posts.map((i) => (
            <article className="bh-post" key={i.id}>
              <BBHAvatar size={42} />
              <div className="bh-post-main">
                <p className="bh-post-head">
                  <b>{meta(i, "handle", "baekhyunee_exo")}</b> <Verified />
                  <small>{meta(i, "date", i.time)}</small>
                  <span className="bh-threads-mark" aria-hidden="true">
                    @
                  </span>
                </p>
                <button className="bh-post-body social-body" onClick={() => openItem(p, i)}>
                  {i.body}
                </button>
                <div className="bh-post-actions">
                  <button
                    aria-label="点赞"
                    aria-pressed={liked.includes(i.id)}
                    onClick={() => toggle(i.id)}
                  >
                    <Heart
                      size={21}
                      fill={liked.includes(i.id) ? "#ff3040" : "none"}
                      color={liked.includes(i.id) ? "#ff3040" : "currentColor"}
                    />
                    <span className={liked.includes(i.id) ? "bh-liked" : ""}>
                      {meta(i, "likeLabel", String(i.likes))}
                    </span>
                  </button>
                  <button aria-label="评论" onClick={() => openItem(p, i)}>
                    <MessageCircle size={21} />
                    {meta(i, "commentLabel", String(i.comments.length))}
                  </button>
                  <button aria-label="转发">
                    <Repeat2 size={21} />
                    {meta(i, "repostLabel", "0")}
                  </button>
                  <button aria-label="分享">
                    <Send size={20} />
                  </button>
                  <button aria-label="收藏">
                    <Bookmark size={20} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        {tab !== "串文" && <p className="bh-empty">还没有{tab}</p>}
      </div>
    </div>
  );
}

export function InstagramSkin(p: Props) {
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState<Item | null>(null);
  const { liked, toggle } = useLiked(p, "instagramLiked");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  const tabs = [Grid3X3, Clapperboard, Repeat2, CircleUserRound];
  return (
    <div className="catalog-skin bh-ui bh-instagram">
      <header className="bh-topbar bh-ig-topbar">
        <button
          aria-label={selected ? "返回主页" : "返回"}
          onClick={() => (selected ? setSelected(null) : p.onBack())}
        >
          <ArrowLeft size={24} />
        </button>
        <strong className="bh-ig-name">
          {meta(profile, "handle", "baekhyunee_exo")} <Verified />
        </strong>
        <div className="bh-top-actions">
          <button aria-label="通知">
            <Bell size={23} />
          </button>
          <button aria-label="更多">
            <MoreHorizontal size={23} />
          </button>
        </div>
      </header>
      <div className="bh-scroll">
        {selected ? (
          <article className="bh-ig-post">
            <header>
              <DogAvatar size={34} />
              <b>{meta(profile, "handle", "baekhyunee_exo")}</b>
              <Verified />
            </header>
            <img src={safeMedia(selected.media)} alt={selected.title} />
            <div className="bh-post-actions bh-ig-actions">
              <button
                aria-label="点赞"
                aria-pressed={liked.includes(selected.id)}
                onClick={() => toggle(selected.id)}
              >
                <Heart
                  size={25}
                  fill={liked.includes(selected.id) ? "#ff3040" : "none"}
                  color={liked.includes(selected.id) ? "#ff3040" : "currentColor"}
                />
              </button>
              <button aria-label="评论">
                <MessageCircle size={25} />
              </button>
              <button aria-label="分享">
                <Send size={24} />
              </button>
              <button aria-label="收藏" className="bh-save">
                <Bookmark size={24} />
              </button>
            </div>
            <p className="bh-ig-caption">
              <b>{meta(profile, "handle", "baekhyunee_exo")}</b>{" "}
              {selected.body}
            </p>
            <small className="bh-ig-time">{selected.time}</small>
          </article>
        ) : (
          <>
            <section className="bh-ig-head">
              <DogAvatar size={88} />
              <div className="bh-ig-name-block">
                <h1>{meta(profile, "displayName", "BaekHyun.")}</h1>
                <div className="bh-ig-stats">
                  <div>
                    <b>{meta(profile, "postCount", "79")}</b>
                    <small>篇帖子</small>
                  </div>
                  <div>
                    <b>{meta(profile, "followers", "2,061万")}</b>
                    <small>位粉丝</small>
                  </div>
                  <div>
                    <b>{meta(profile, "following", "23")}</b>
                    <small>关注</small>
                  </div>
                </div>
              </div>
            </section>
            <p className="bh-ig-followed">{meta(profile, "followedBy", "")}</p>
            <div className="bh-actions bh-ig-buttons">
              <button>
                已关注 <ChevronDown size={15} />
              </button>
              <button>发消息</button>
              <button aria-label="推荐关注" className="bh-ig-add">
                <UserPlus size={18} />
              </button>
            </div>
            <nav className="bh-ig-tabs" aria-label="Instagram 标签">
              {tabs.map((Icon, n) => (
                <button
                  key={n}
                  className={tab === n ? "on" : ""}
                  aria-pressed={tab === n}
                  aria-label={["帖子", "Reels", "转发", "标记"][n]}
                  onClick={() => setTab(n)}
                >
                  <Icon size={24} />
                </button>
              ))}
            </nav>
            {tab === 0 ? (
              <div className="bh-ig-grid">
                {posts.map((i) => (
                  <button
                    key={i.id}
                    aria-label={i.title}
                    onClick={() => {
                      openItem(p, i);
                      if (!p.creator && !i.password) setSelected(i);
                    }}
                  >
                    <img className="ig-post-media" src={safeMedia(i.media)} alt="" loading="lazy" />
                    <span className="bh-ig-multi" aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="bh-empty">还没有内容</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function XSkin(p: Props) {
  const [tab, setTab] = useState(0);
  const { liked, toggle } = useLiked(p, "xLiked");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter((i) => meta(i, "profile") !== "true");
  const nav = [Home, Search, Bell, MessageCircle];
  return (
    <div className="catalog-skin bh-ui bh-x">
      <header className="bh-topbar bh-x-topbar">
        <button aria-label="返回" onClick={p.onBack}>
          <ArrowLeft size={21} />
        </button>
        <div className="bh-top-actions">
          <button aria-label="更多">
            <MoreHorizontal size={21} />
          </button>
          <button aria-label="搜索">
            <Search size={21} />
          </button>
        </div>
      </header>
      <div className="bh-scroll bh-x-scroll">
        <div className="bh-x-banner" aria-hidden="true" />
        <section className="bh-x-head">
          <XAvatar size={82} />
          <div className="bh-x-head-actions">
            <button aria-label="通知">
              <Bell size={19} />
            </button>
            <button aria-label="分享主页">
              <Share size={18} />
            </button>
          </div>
        </section>
        <h1 className="bh-x-name">
          {meta(profile, "displayName", "Baekhyun_EXO")} <Verified />
        </h1>
        <p className="bh-x-handle">{meta(profile, "handle", "@B_hundred_Hyun")}</p>
        <p className="bh-x-bio">{meta(profile, "bio", "EXO")}</p>
        <p className="bh-x-meta">
          <span>
            <MapPin size={15} /> {meta(profile, "location", "대한민국 서울")}
          </span>
          <span>
            <CalendarDays size={15} /> {meta(profile, "joined", "2018年5月 加入")}
          </span>
        </p>
        <p className="bh-x-counts">
          <b>{meta(profile, "following", "8")}</b> 正在关注{" "}
          <b>{meta(profile, "followers", "7,774,797")}</b> 关注者
        </p>
        <p className="bh-x-followed">{meta(profile, "followedBy", "")}</p>
        <div className="bh-actions bh-x-buttons">
          <button>私信</button>
          <button>正在关注</button>
        </div>
        <nav className="bh-x-tabs" aria-label="X 标签">
          <button className="on">
            帖子 <ChevronDown size={15} />
          </button>
          <button aria-label="回复">
            <MessageCircle size={21} />
          </button>
          <button aria-label="转发">
            <Repeat2 size={21} />
          </button>
          <button aria-label="媒体">
            <SquarePlay size={21} />
          </button>
        </nav>
        {posts.map((i) => (
          <article className="bh-post bh-x-post" key={i.id}>
            <XAvatar size={42} />
            <div className="bh-post-main">
              <p className="bh-post-head">
                <b>{meta(profile, "displayName", "Baekhyun_EXO")}</b>{" "}
                <Verified />
                <small>
                  {meta(i, "handleShort", "@B_hundred_H…")} ·{" "}
                  {meta(i, "date", i.time)}
                </small>
                <span className="bh-x-mark" aria-hidden="true">
                  <X size={17} />
                </span>
              </p>
              {meta(i, "translated") && (
                <small className="bh-x-translated">
                  {meta(i, "translated")}
                </small>
              )}
              <button className="bh-post-body" onClick={() => openItem(p, i)}>
                {i.body}
              </button>
              {safeMedia(i.media) && (
                <button
                  className="bh-x-media"
                  aria-label="打开图片"
                  onClick={() => openItem(p, i)}
                >
                  <img className="ig-post-media" src={safeMedia(i.media)} alt="" loading="lazy" />
                </button>
              )}
              <div className="bh-post-actions bh-x-actions">
                <button aria-label="评论" onClick={() => openItem(p, i)}>
                  <MessageCircle size={18} />
                  {meta(i, "commentLabel", String(i.comments.length))}
                </button>
                <button aria-label="转发">
                  <Repeat2 size={18} />
                  {meta(i, "repostLabel", "0")}
                </button>
                <button
                  aria-label="点赞"
                  aria-pressed={liked.includes(i.id)}
                  onClick={() => toggle(i.id)}
                >
                  <Heart
                    size={18}
                    fill={liked.includes(i.id) ? "#f91880" : "none"}
                    color={liked.includes(i.id) ? "#f91880" : "currentColor"}
                  />
                  {meta(i, "likeLabel", String(i.likes))}
                </button>
                <button aria-label="分享">
                  <Share size={17} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <button className="bh-x-compose" aria-label="发帖">
        <Plus size={27} />
      </button>
      <nav className="bh-x-nav" aria-label="X 导航">
        {nav.map((Icon, n) => (
          <button
            key={n}
            aria-label={["主页", "搜索", "通知", "私信"][n]}
            aria-pressed={tab === n}
            onClick={() => setTab(n)}
          >
            <Icon size={25} />
            {n === 2 && <span className="bh-x-badge">5</span>}
            {n === 1 && <span className="bh-x-badge bh-x-badge-one">1</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function PurpleAvatar({ size = 76 }: { size?: number }) {
  return (
    <span
      className="bh-avatar bh-avatar-purple"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      BAEKHYUN
    </span>
  );
}

export function RedbookSkin(p: Props) {
  const [selected, setSelected] = useState<Item | null>(null);
  const { liked, toggle } = useLiked(p, "redbookLiked");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const notes = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  return (
    <div className="catalog-skin bh-ui bh-redbook">
      <header className="bh-topbar bh-rb-topbar">
        <button
          aria-label={selected ? "返回主页" : "返回"}
          onClick={() => (selected ? setSelected(null) : p.onBack())}
        >
          <ArrowLeft size={23} />
        </button>
        <div className="bh-top-actions">
          <button aria-label="搜索">
            <Search size={22} />
          </button>
          <button aria-label="分享主页">
            <Share size={21} />
          </button>
        </div>
      </header>
      <div className="bh-scroll bh-rb-scroll">
        {selected ? (
          <article className="bh-rb-detail">
            <img src={safeMedia(selected.media)} alt={selected.title} />
            <h1>{selected.title}</h1>
            <p>{selected.body}</p>
            <p className="bh-rb-detail-meta">
              <PurpleAvatar size={26} /> BAEKHYUN · {selected.time}
              <button
                aria-label="点赞"
                aria-pressed={liked.includes(selected.id)}
                onClick={() => toggle(selected.id)}
              >
                <Heart
                  size={20}
                  fill={liked.includes(selected.id) ? "#ff2442" : "none"}
                  color={liked.includes(selected.id) ? "#ff2442" : "#666"}
                />
                {meta(selected, "likeLabel", String(selected.likes))}
              </button>
            </p>
          </article>
        ) : (
          <>
            <section className="bh-rb-head">
              <PurpleAvatar size={78} />
              <h1>
                {meta(profile, "displayName", "BAEKHYUN")}{" "}
                <BadgeCheck
                  size={17}
                  fill="#ff2442"
                  color="#fff"
                  aria-label="已认证"
                />
                <small>{meta(profile, "role", "歌手")}</small>
              </h1>
              <div className="bh-rb-stats">
                <div>
                  <b>{meta(profile, "following", "0")}</b>
                  <small>关注</small>
                </div>
                <div>
                  <b>{meta(profile, "followers", "43.4万")}</b>
                  <small>粉丝</small>
                </div>
                <div>
                  <b>{meta(profile, "likes", "181.8万")}</b>
                  <small>获赞与收藏</small>
                </div>
              </div>
              <p className="bh-rb-bio">
                {meta(profile, "bio", "欢迎来到伯贤的朋友圈 'ㅅ'")}
              </p>
              <div className="bh-rb-buttons">
                <button className="bh-rb-follow">
                  <Star size={16} fill="#fff" /> 星标关注
                </button>
                <button>发私信</button>
              </div>
            </section>
            <nav className="bh-rb-tabs" aria-label="小红书标签">
              <button className="on">笔记</button>
              <button>收藏</button>
              <button>赞过</button>
            </nav>
            <div className="bh-rb-grid">
              {notes.map((i, n) => (
                <article
                  className={"bh-rb-card" + (n % 3 === 1 ? " tall" : "")}
                  key={i.id}
                >
                  <button
                    aria-label={i.title}
                    onClick={() => {
                      openItem(p, i);
                      if (!p.creator && !i.password) setSelected(i);
                    }}
                  >
                    <img src={safeMedia(i.media)} alt="" loading="lazy" />
                  </button>
                  <h2>{i.title}</h2>
                  <p>
                    <PurpleAvatar size={18} />
                    <span>BAEKHYUN</span>
                    <small>{meta(i, "date", i.time)}</small>
                    <button
                      aria-label="点赞"
                      aria-pressed={liked.includes(i.id)}
                      onClick={() => toggle(i.id)}
                    >
                      <Heart
                        size={15}
                        fill={liked.includes(i.id) ? "#ff2442" : "none"}
                        color={liked.includes(i.id) ? "#ff2442" : "#999"}
                      />
                      {meta(i, "likeLabel", String(i.likes))}
                    </button>
                  </p>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function DouyinSkin(p: Props) {
  const [selected, setSelected] = useState<Item | null>(null);
  const { liked, toggle } = useLiked(p, "douyinLiked");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const works = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  return (
    <div className="catalog-skin bh-ui bh-douyin">
      <header className="bh-topbar bh-dy-topbar">
        <button
          aria-label={selected ? "返回主页" : "返回"}
          onClick={() => (selected ? setSelected(null) : p.onBack())}
        >
          <ArrowLeft size={23} />
        </button>
        <div className="bh-top-actions">
          <button aria-label="搜索">
            <Search size={22} />
          </button>
          <button aria-label="分享主页">
            <Share size={21} />
          </button>
        </div>
      </header>
      <div className="bh-scroll bh-dy-scroll">
        {selected ? (
          <article className="bh-dy-detail">
            <img src={safeMedia(selected.media)} alt={selected.title} />
            <div className="bh-dy-detail-bar">
              <div>
                <b>@{meta(profile, "displayName", "BAEKHYUN")}</b>
                <p>{selected.title}</p>
              </div>
              <button
                aria-label="点赞"
                aria-pressed={liked.includes(selected.id)}
                onClick={() => toggle(selected.id)}
              >
                <Heart
                  size={30}
                  fill={liked.includes(selected.id) ? "#fe2c55" : "#fff"}
                  color={liked.includes(selected.id) ? "#fe2c55" : "#fff"}
                />
                {meta(selected, "likeLabel", String(selected.likes))}
              </button>
            </div>
          </article>
        ) : (
          <>
            <section className="bh-dy-head">
              <p className="bh-dy-script">Essence of Reverie</p>
              <div className="bh-dy-id">
                <PurpleAvatar size={78} />
                <div>
                  <h1>
                    {meta(profile, "displayName", "BAEKHYUN")}{" "}
                    <BadgeCheck
                      size={17}
                      fill="#f7c948"
                      color="#161823"
                      aria-label="已认证"
                    />
                    <small>{meta(profile, "role", "歌手")}</small>
                  </h1>
                  <p>抖音号：{meta(profile, "handle", "baekhyun_cn")}</p>
                </div>
              </div>
              <div className="bh-dy-stats">
                <div>
                  <b>{meta(profile, "likes", "4395.6万")}</b>
                  <small>获赞</small>
                </div>
                <div>
                  <b>{meta(profile, "following", "0")}</b>
                  <small>关注</small>
                </div>
                <div>
                  <b>{meta(profile, "followers", "184.8万")}</b>
                  <small>粉丝</small>
                </div>
              </div>
              <p className="bh-dy-meta">
                <span>{meta(profile, "verified", "已实名")}</span>
                <span>IP：{meta(profile, "ip", "韩国")}</span>
                <span>{meta(profile, "tag", "趣追")}</span>
              </p>
              <div className="bh-dy-buttons">
                <button className="bh-dy-follow">特别关注</button>
                <button>发私信</button>
                <button>去听歌</button>
              </div>
            </section>
            <nav className="bh-dy-tabs" aria-label="抖音标签">
              <button className="on">
                作品 <small>{meta(profile, "workCount", "110")}</small>
              </button>
              <button>
                音乐 <small>{meta(profile, "musicCount", "60")}</small>
              </button>
              <button>
                喜欢 <small>{meta(profile, "likedCount", "4")}</small>
              </button>
            </nav>
            <div className="bh-dy-collections">
              <button>啵动心贤🎵</button>
              <button>506号百宝箱</button>
            </div>
            <div className="bh-dy-grid">
              {works.map((i) => (
                <button
                  key={i.id}
                  aria-label={i.title}
                  onClick={() => {
                    openItem(p, i);
                    if (!p.creator && !i.password) setSelected(i);
                  }}
                >
                  <img src={safeMedia(i.media)} alt="" loading="lazy" />
                  <span>
                    <Heart size={13} fill="#fff" color="#fff" />
                    {meta(i, "likeLabel", String(i.likes))}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function HannamMapsSkin(p: Props) {
  const [navigating, setNavigating] = useState(false);
  const route = p.items.find((i) => meta(i, "route") === "true") ?? p.items[0];
  const dest = meta(route, "destination", "汉南洞 한남동");
  const eta = meta(route, "eta", "12 分钟");
  const distance = meta(route, "distance", "3.2 公里");
  return (
    <div className="bh-map">
      <header className="bh-map-top">
        <button aria-label="返回" onClick={p.onBack}>
          <ArrowLeft size={20} />
        </button>
        <div className="bh-map-search">
          <Search size={15} />
          <span>{dest}</span>
        </div>
      </header>
      <svg
        className="bh-map-svg"
        viewBox="0 0 360 520"
        role="img"
        aria-label="首尔汉南洞导航地图"
      >
        <rect width="360" height="520" fill="#eef2e4" />
        {/* Han River */}
        <path d="M0 430 Q120 400 210 428 T360 415 V520 H0 Z" fill="#a8d4e6" />
        <text x="150" y="478" className="bh-map-water">한강 汉江</text>
        {/* parks */}
        <rect x="238" y="70" width="96" height="86" rx="18" fill="#cfe3bd" />
        <rect x="18" y="250" width="82" height="70" rx="16" fill="#d8e8c6" />
        {/* streets */}
        <g stroke="#ffffff" strokeLinecap="round">
          <path d="M-10 150 H370" strokeWidth="17" />
          <path d="M-10 300 H370" strokeWidth="14" />
          <path d="M70 -10 V440" strokeWidth="14" />
          <path d="M205 -10 V450" strokeWidth="17" />
          <path d="M310 -10 V430" strokeWidth="12" />
          <path d="M-10 385 Q150 350 370 380" strokeWidth="12" />
          <path d="M205 450 L250 520" strokeWidth="13" />
        </g>
        <g stroke="#f3d27a" strokeLinecap="round" fill="none">
          <path d="M-10 150 H370" strokeWidth="3" strokeDasharray="10 8" />
          <path d="M205 -10 V450" strokeWidth="3" strokeDasharray="10 8" />
        </g>
        {/* route: Itaewon -> Hannam-dong */}
        <path
          d="M70 300 H205 V215 H262"
          fill="none"
          stroke="#2f7df6"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={navigating ? "bh-map-route-live" : ""}
        />
        <circle cx="70" cy="300" r="10" fill="#fff" stroke="#2f7df6" strokeWidth="5" />
        <text x="42" y="332" className="bh-map-label">이태원 梨泰院</text>
        <text x="112" y="140" className="bh-map-label">한남대로</text>
        <text x="214" y="398" className="bh-map-label">한남대교</text>
        <text x="252" y="118" className="bh-map-label">남산공원</text>
        {/* destination pin */}
        <g transform="translate(262 215)">
          <path d="M0 4 C-16 -14 -16 -38 0 -38 C16 -38 16 -14 0 4Z" fill="#e5484d" />
          <circle cy="-25" r="6.5" fill="#fff" />
        </g>
        <rect x="216" y="150" width="118" height="30" rx="9" fill="#1c1c1e" />
        <text x="275" y="170" textAnchor="middle" className="bh-map-dest">
          한남동 汉南洞
        </text>
      </svg>
      <section className="bh-map-sheet">
        <div className="bh-map-grab" />
        <h2>
          <MapPin size={19} color="#e5484d" /> {dest}
        </h2>
        <p className="bh-map-sub">首尔特别市 龙山区 · Hannam-dong</p>
        <div className="bh-map-meta">
          <strong>{eta}</strong>
          <span>{distance}</span>
          <span>{navigating ? "导航中 · 沿汉南大路直行" : "经汉南大路"}</span>
        </div>
        <button
          className="bh-map-start"
          onClick={() => setNavigating((v) => !v)}
        >
          <Navigation size={17} />
          {navigating ? "结束导航" : "开始导航"}
        </button>
      </section>
    </div>
  );
}
