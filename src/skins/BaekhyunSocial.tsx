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
  House,
  Users,
  MessageSquareText,
  CircleUserRound as CircleUser,
  Share,
  Star,
  SquarePlay,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { safeMedia, type Item } from "../schema";
import { useSkinState } from "../skinState";
import { meta, type Props } from "./shared";
import {
  CommentSection,
  Composer,
  FollowButton,
  VideoFeed,
  postMedia,
  useUserPosts,
  type UserPost,
  type VideoSlide,
} from "./socialFeatures";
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
  const [view, setView] = useState<"timeline" | "profile" | "compose">("timeline");
  const [tab, setTab] = useState("串文");
  const [replyOpen, setReplyOpen] = useState("");
  const { liked, toggle } = useLiked(p, "threadsLiked");
  const { posts: userPosts, publish } = useUserPosts(p, "threadsUserPosts");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter((i) => meta(i, "profile") !== "true");
  const seed = [
    { id: "threads-seed-1", author: "baekhyunee_exo", body: "오늘은 모하고있어?ㅎㅎ", date: "刚刚", likeLabel: "2.1万", commentLabel: "3,204" },
    { id: "threads-seed-2", author: "爱丽", body: "哥哥今天也辛苦了❤️ 早点休息", date: "1小时", likeLabel: "520", commentLabel: "66" },
    { id: "threads-seed-3", author: "baekhyunee_exo", body: "배부르다아아아~~~~ 밥먹고 홍시먹었어", date: "3小时", likeLabel: "4.8万", commentLabel: "5,106" },
    { id: "threads-seed-4", author: "爱丽", body: "想见你 ㅜㅜ 明天也要见面", date: "5小时", likeLabel: "131", commentLabel: "20" },
  ];
  const postCard = (
    id: string,
    author: string,
    body: string,
    date: string,
    likeLabel: string,
    commentLabel: string,
    img = "",
    item?: Item,
  ) => (
    <article className="bh-post" key={id}>
      <BBHAvatar size={42} />
      <div className="bh-post-main">
        <p className="bh-post-head">
          <b>{author}</b> {author !== "爱丽" && <Verified />}
          <small>{date}</small>
          <span className="bh-threads-mark" aria-hidden="true">
            @
          </span>
        </p>
        <button
          className="bh-post-body social-body"
          onClick={() => item && openItem(p, item)}
        >
          {body}
        </button>
        {img && <img className="bh-post-img" src={img} alt="" loading="lazy" />}
        <div className="bh-post-actions">
          <button
            aria-label="点赞"
            aria-pressed={liked.includes(id)}
            onClick={() => toggle(id)}
          >
            <Heart
              size={21}
              fill={liked.includes(id) ? "#ff3040" : "none"}
              color={liked.includes(id) ? "#ff3040" : "currentColor"}
            />
            <span className={liked.includes(id) ? "bh-liked" : ""}>{likeLabel}</span>
          </button>
          <button
            aria-label="回复"
            onClick={() => setReplyOpen(replyOpen === id ? "" : id)}
          >
            <MessageCircle size={21} />
            {commentLabel}
          </button>
          <button aria-label="转发">
            <Repeat2 size={21} />
          </button>
          <button aria-label="分享">
            <Send size={20} />
          </button>
        </div>
        {replyOpen === id && (
          <CommentSection p={p} storageKey="threadsComments" itemId={id} />
        )}
      </div>
    </article>
  );
  return (
    <div className="catalog-skin bh-ui bh-threads">
      <header className="bh-topbar">
        <button aria-label="返回桌面" onClick={p.onBack}>
          <ArrowLeft size={22} />
        </button>
        <strong>{view === "timeline" ? "主页" : view === "compose" ? "新串文" : ""}</strong>
        <div className="bh-top-actions">
          <button aria-label="搜索">
            <Search size={24} />
          </button>
          <button aria-label="通知">
            <Bell size={24} />
          </button>
        </div>
      </header>
      {view === "compose" ? (
        <Composer
          items={posts.filter((i) => safeMedia(i.media))}
          placeholder="有什么新鲜事…"
          publishLabel="发布"
          onClose={() => setView("timeline")}
          onPublish={(post) => {
            publish(post);
            setView("timeline");
          }}
        />
      ) : (
        <div className="bh-scroll">
          {view === "timeline" && (
            <>
              {userPosts.map((post) =>
                postCard(
                  post.id,
                  "爱丽",
                  post.body,
                  "刚刚",
                  liked.includes(post.id) ? "1" : "0",
                  "0",
                  postMedia(post, posts),
                ),
              )}
              {posts.map((i) =>
                postCard(
                  i.id,
                  meta(i, "handle", "baekhyunee_exo"),
                  i.body,
                  meta(i, "date", i.time),
                  meta(i, "likeLabel", String(i.likes)),
                  meta(i, "commentLabel", String(i.comments.length)),
                  "",
                  i,
                ),
              )}
              {seed.map((post) =>
                postCard(post.id, post.author, post.body, post.date, post.likeLabel, post.commentLabel),
              )}
            </>
          )}
          {view === "profile" && (
            <>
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
                <FollowButton p={p} storageKey="threadsFollow" />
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
              {tab === "串文" && (
                <>
                  {userPosts.map((post) =>
                    postCard(post.id, "爱丽", post.body, "刚刚", "0", "0", postMedia(post, posts)),
                  )}
                  {posts.map((i) =>
                    postCard(
                      i.id,
                      meta(i, "handle", "baekhyunee_exo"),
                      i.body,
                      meta(i, "date", i.time),
                      meta(i, "likeLabel", String(i.likes)),
                      meta(i, "commentLabel", String(i.comments.length)),
                      "",
                      i,
                    ),
                  )}
                </>
              )}
              {tab !== "串文" && <p className="bh-empty">还没有{tab}</p>}
            </>
          )}
        </div>
      )}
      <nav className="bh-bottom-nav" aria-label="Threads 导航">
        <button
          className={view === "timeline" ? "on" : ""}
          aria-label="主页"
          aria-pressed={view === "timeline"}
          onClick={() => setView("timeline")}
        >
          <House size={25} />
        </button>
        <button aria-label="发布串文" onClick={() => setView("compose")}>
          <Plus size={27} />
        </button>
        <button
          className={view === "profile" ? "on" : ""}
          aria-label="个人主页"
          aria-pressed={view === "profile"}
          onClick={() => setView("profile")}
        >
          <CircleUser size={25} />
        </button>
      </nav>
    </div>
  );
}

export function InstagramSkin(p: Props) {
  const [view, setView] = useState<"feed" | "reels" | "profile" | "compose">("feed");
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState<Item | null>(null);
  const [commentOpen, setCommentOpen] = useState("");
  const { liked, toggle } = useLiked(p, "instagramLiked");
  const { posts: userPosts, publish } = useUserPosts(p, "instagramUserPosts");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  const tabs = [Grid3X3, Clapperboard, Repeat2, CircleUserRound];
  const feedPost = (
    id: string,
    author: string,
    img: string,
    caption: string,
    time: string,
  ) => (
    <article className="bh-ig-post bh-feed-post" key={id}>
      <header>
        <DogAvatar size={34} />
        <b>{author}</b>
        {author !== "爱丽" && <Verified />}
      </header>
      {img && <img src={img} alt="" loading="lazy" />}
      <div className="bh-post-actions bh-ig-actions">
        <button
          aria-label="点赞"
          aria-pressed={liked.includes(id)}
          onClick={() => toggle(id)}
        >
          <Heart
            size={25}
            fill={liked.includes(id) ? "#ff3040" : "none"}
            color={liked.includes(id) ? "#ff3040" : "currentColor"}
          />
        </button>
        <button
          aria-label="评论"
          onClick={() => setCommentOpen(commentOpen === id ? "" : id)}
        >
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
        <b>{author}</b> {caption}
      </p>
      <small className="bh-ig-time">{time}</small>
      {commentOpen === id && (
        <CommentSection
          p={p}
          storageKey="instagramComments"
          itemId={id}
          seed={["哥哥好帅!!!"]}
        />
      )}
    </article>
  );
  return (
    <div className="catalog-skin bh-ui bh-instagram">
      <header className="bh-topbar bh-ig-topbar">
        <button
          aria-label={selected ? "返回主页" : "返回桌面"}
          onClick={() => (selected ? setSelected(null) : p.onBack())}
        >
          <ArrowLeft size={24} />
        </button>
        <strong className="bh-ig-name">
          {view === "reels" ? "Reels" : meta(profile, "handle", "baekhyunee_exo")}{" "}
          {view !== "reels" && <Verified />}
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
      {view === "reels" && (
        <VideoFeed
          p={p}
          slides={posts.map((i) => ({
            id: i.id,
            img: safeMedia(i.media),
            author: meta(profile, "handle", "baekhyunee_exo"),
            caption: i.body,
            music: "BAEKHYUN · 原声",
            likeLabel: meta(i, "likeLabel", ""),
          }))}
          liked={liked}
          toggleLike={toggle}
          commentKey="instagramReelComments"
        />
      )}
      {view === "compose" && (
        <Composer
          items={posts}
          placeholder="写文案… 자기야 오늘도 예쁘지?"
          onClose={() => setView("feed")}
          onPublish={(post) => {
            publish(post);
            setView("feed");
          }}
        />
      )}
      {(view === "feed" || view === "profile") && (
        <div className="bh-scroll">
          {view === "feed" && !selected && (
            <>
              {userPosts.map((post) =>
                feedPost(
                  post.id,
                  "爱丽",
                  postMedia(post, posts),
                  post.body,
                  "刚刚",
                ),
              )}
              {posts.map((i) =>
                feedPost(
                  i.id,
                  meta(profile, "handle", "baekhyunee_exo"),
                  safeMedia(i.media),
                  i.body,
                  i.time,
                ),
              )}
            </>
          )}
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
                <button
                  aria-label="评论"
                  onClick={() =>
                    setCommentOpen(commentOpen === selected.id ? "" : selected.id)
                  }
                >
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
              {commentOpen === selected.id && (
                <CommentSection
                  p={p}
                  storageKey="instagramComments"
                  itemId={selected.id}
                />
              )}
            </article>
          ) : (
            view === "profile" && (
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
                  <FollowButton
                    p={p}
                    storageKey="instagramFollow"
                    label="关注"
                    followingLabel="已关注"
                  />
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
                      onClick={() => (n === 1 ? setView("reels") : setTab(n))}
                    >
                      <Icon size={24} />
                    </button>
                  ))}
                </nav>
                {tab === 0 ? (
                  <div className="bh-ig-grid">
                    {userPosts
                      .filter((post) => postMedia(post, posts))
                      .map((post) => (
                        <button
                          key={post.id}
                          aria-label={post.body || "我的帖子"}
                          onClick={() => setView("feed")}
                        >
                          <img
                            className="ig-post-media"
                            src={postMedia(post, posts)}
                            alt=""
                            loading="lazy"
                          />
                        </button>
                      ))}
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
            )
          )}
        </div>
      )}
      <nav className="bh-bottom-nav" aria-label="Instagram 导航">
        <button
          className={view === "feed" ? "on" : ""}
          aria-label="动态"
          aria-pressed={view === "feed"}
          onClick={() => setView("feed")}
        >
          <House size={25} />
        </button>
        <button
          className={view === "reels" ? "on" : ""}
          aria-label="Reels"
          aria-pressed={view === "reels"}
          onClick={() => setView("reels")}
        >
          <Clapperboard size={25} />
        </button>
        <button aria-label="发布帖子" onClick={() => setView("compose")}>
          <Plus size={27} />
        </button>
        <button
          className={view === "profile" ? "on" : ""}
          aria-label="主页"
          aria-pressed={view === "profile"}
          onClick={() => setView("profile")}
        >
          <CircleUser size={25} />
        </button>
      </nav>
    </div>
  );
}

export function XSkin(p: Props) {
  const [view, setView] = useState<"timeline" | "profile" | "compose">("timeline");
  const [tab, setTab] = useState(0);
  const [replyOpen, setReplyOpen] = useState("");
  const { liked, toggle } = useLiked(p, "xLiked");
  const { posts: userPosts, publish } = useUserPosts(p, "xUserPosts");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const posts = p.items.filter((i) => meta(i, "profile") !== "true");
  const nav = [Home, Search, Bell, MessageCircle];
  const postCard = (
    id: string,
    author: string,
    handle: string,
    body: string,
    date: string,
    likeLabel: string,
    commentLabel: string,
    img = "",
    item?: Item,
  ) => (
    <article className="bh-post bh-x-post" key={id}>
      <XAvatar size={42} />
      <div className="bh-post-main">
        <p className="bh-post-head">
          <b>{author}</b> {author !== "爱丽" && <Verified />}
          <small>
            {handle} · {date}
          </small>
          <span className="bh-x-mark" aria-hidden="true">
            <X size={17} />
          </span>
        </p>
        {item && meta(item, "translated") && (
          <small className="bh-x-translated">{meta(item, "translated")}</small>
        )}
        <button
          className="bh-post-body"
          onClick={() => item && openItem(p, item)}
        >
          {body}
        </button>
        {img && (
          <span className="bh-x-media">
            <img className="ig-post-media" src={img} alt="" loading="lazy" />
          </span>
        )}
        <div className="bh-post-actions bh-x-actions">
          <button
            aria-label="回复"
            onClick={() => setReplyOpen(replyOpen === id ? "" : id)}
          >
            <MessageCircle size={18} />
            {commentLabel}
          </button>
          <button aria-label="转发">
            <Repeat2 size={18} />
            {item ? meta(item, "repostLabel", "0") : "0"}
          </button>
          <button
            aria-label="点赞"
            aria-pressed={liked.includes(id)}
            onClick={() => toggle(id)}
          >
            <Heart
              size={18}
              fill={liked.includes(id) ? "#f91880" : "none"}
              color={liked.includes(id) ? "#f91880" : "currentColor"}
            />
            {likeLabel}
          </button>
          <button aria-label="分享">
            <Share size={17} />
          </button>
        </div>
        {replyOpen === id && (
          <CommentSection p={p} storageKey="xComments" itemId={id} />
        )}
      </div>
    </article>
  );
  const timeline = (
    <>
      {userPosts.map((post) =>
        postCard(
          post.id,
          "爱丽",
          "@aili",
          post.body,
          "刚刚",
          liked.includes(post.id) ? "1" : "0",
          "0",
          postMedia(post, posts),
        ),
      )}
      {posts.map((i) =>
        postCard(
          i.id,
          meta(profile, "displayName", "Baekhyun_EXO"),
          meta(i, "handleShort", "@B_hundred_H…"),
          i.body,
          meta(i, "date", i.time),
          meta(i, "likeLabel", String(i.likes)),
          meta(i, "commentLabel", String(i.comments.length)),
          safeMedia(i.media),
          i,
        ),
      )}
    </>
  );
  return (
    <div className="catalog-skin bh-ui bh-x">
      <header className="bh-topbar bh-x-topbar">
        <button aria-label="返回桌面" onClick={p.onBack}>
          <ArrowLeft size={21} />
        </button>
        <strong>{view === "timeline" ? "主页" : view === "compose" ? "发帖" : ""}</strong>
        <div className="bh-top-actions">
          <button aria-label="个人主页" onClick={() => setView("profile")}>
            <CircleUser size={21} />
          </button>
          <button aria-label="搜索">
            <Search size={21} />
          </button>
        </div>
      </header>
      {view === "compose" ? (
        <Composer
          items={posts.filter((i) => safeMedia(i.media))}
          placeholder="有什么新鲜事?!"
          publishLabel="发帖"
          onClose={() => setView("timeline")}
          onPublish={(post) => {
            publish(post);
            setView("timeline");
          }}
        />
      ) : (
        <div className="bh-scroll bh-x-scroll">
          {view === "timeline" ? (
            timeline
          ) : (
            <>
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
                <FollowButton
                  p={p}
                  storageKey="xFollow"
                  label="关注"
                  followingLabel="正在关注"
                />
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
              {timeline}
            </>
          )}
        </div>
      )}
      {view !== "compose" && (
        <button
          className="bh-x-compose"
          aria-label="发帖"
          onClick={() => setView("compose")}
        >
          <Plus size={27} />
        </button>
      )}
      <nav className="bh-x-nav" aria-label="X 导航">
        {nav.map((Icon, n) => (
          <button
            key={n}
            aria-label={["主页", "搜索", "通知", "私信"][n]}
            aria-pressed={tab === n}
            onClick={() => {
              setTab(n);
              if (n === 0) setView("timeline");
            }}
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
  const [view, setView] = useState<"discover" | "profile" | "compose">("discover");
  const [selected, setSelected] = useState<Item | null>(null);
  const [userSelected, setUserSelected] = useState<UserPost | null>(null);
  const { liked, toggle } = useLiked(p, "redbookLiked");
  const { liked: collected, toggle: toggleCollect } = useLiked(p, "redbookCollected");
  const { posts: userPosts, publish } = useUserPosts(p, "redbookUserPosts");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const notes = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  const detail = userSelected
    ? {
        id: userSelected.id,
        title: userSelected.title || "我的笔记",
        body: userSelected.body,
        img: postMedia(userSelected, notes),
        author: "爱丽",
        time: "刚刚",
        likeLabel: liked.includes(userSelected.id) ? "1" : "0",
      }
    : selected
      ? {
          id: selected.id,
          title: selected.title,
          body: selected.body,
          img: safeMedia(selected.media),
          author: "BAEKHYUN",
          time: selected.time,
          likeLabel: meta(selected, "likeLabel", String(selected.likes)),
        }
      : null;
  const card = (
    id: string,
    title: string,
    img: string,
    author: string,
    likeLabel: string,
    tall: boolean,
    onOpen: () => void,
  ) => (
    <article className={"bh-rb-card" + (tall ? " tall" : "")} key={id}>
      <button aria-label={title} onClick={onOpen}>
        {img ? <img src={img} alt="" loading="lazy" /> : <span className="bh-user-post-badge">{title}</span>}
      </button>
      <h2>{title}</h2>
      <p>
        <PurpleAvatar size={18} />
        <span>{author}</span>
        <button
          aria-label="点赞"
          aria-pressed={liked.includes(id)}
          onClick={() => toggle(id)}
        >
          <Heart
            size={15}
            fill={liked.includes(id) ? "#ff2442" : "none"}
            color={liked.includes(id) ? "#ff2442" : "#999"}
          />
          {likeLabel}
        </button>
      </p>
    </article>
  );
  return (
    <div className="catalog-skin bh-ui bh-redbook">
      <header className="bh-topbar bh-rb-topbar">
        <button
          aria-label={detail ? "返回" : "返回桌面"}
          onClick={() =>
            detail
              ? (setSelected(null), setUserSelected(null))
              : p.onBack()
          }
        >
          <ArrowLeft size={23} />
        </button>
        <strong>{view === "discover" ? "发现" : view === "compose" ? "发布笔记" : ""}</strong>
        <div className="bh-top-actions">
          <button aria-label="搜索">
            <Search size={22} />
          </button>
          <button aria-label="分享主页">
            <Share size={21} />
          </button>
        </div>
      </header>
      {view === "compose" ? (
        <Composer
          items={notes}
          allowTitle
          placeholder="写正文… 今天也想见伯贤❤️"
          publishLabel="发布笔记"
          onClose={() => setView("discover")}
          onPublish={(post) => {
            publish(post);
            setView("discover");
          }}
        />
      ) : (
        <div className="bh-scroll bh-rb-scroll">
          {detail ? (
            <article className="bh-rb-detail">
              {detail.img && <img src={detail.img} alt={detail.title} />}
              <h1>{detail.title}</h1>
              <p>{detail.body}</p>
              <p className="bh-rb-detail-meta">
                <PurpleAvatar size={26} /> {detail.author} · {detail.time}
                <button
                  aria-label="点赞"
                  aria-pressed={liked.includes(detail.id)}
                  onClick={() => toggle(detail.id)}
                >
                  <Heart
                    size={20}
                    fill={liked.includes(detail.id) ? "#ff2442" : "none"}
                    color={liked.includes(detail.id) ? "#ff2442" : "#666"}
                  />
                  {detail.likeLabel}
                </button>
                <button
                  aria-label="收藏"
                  aria-pressed={collected.includes(detail.id)}
                  onClick={() => toggleCollect(detail.id)}
                >
                  <Star
                    size={20}
                    fill={collected.includes(detail.id) ? "#f7c948" : "none"}
                    color={collected.includes(detail.id) ? "#f7c948" : "#666"}
                  />
                  收藏
                </button>
              </p>
              <CommentSection
                p={p}
                storageKey="redbookComments"
                itemId={detail.id}
                seed={["哥哥这张好好看!!!", "자기야 看到了吗 ㅎㅎ"]}
              />
            </article>
          ) : view === "discover" ? (
            <div className="bh-rb-grid">
              {userPosts.map((post, n) =>
                card(
                  post.id,
                  post.title || post.body || "我的笔记",
                  postMedia(post, notes),
                  "爱丽",
                  liked.includes(post.id) ? "1" : "0",
                  n % 3 === 1,
                  () => setUserSelected(post),
                ),
              )}
              {notes.map((i, n) =>
                card(
                  i.id,
                  i.title,
                  safeMedia(i.media),
                  "BAEKHYUN",
                  meta(i, "likeLabel", String(i.likes)),
                  n % 3 === 1,
                  () => {
                    openItem(p, i);
                    if (!p.creator && !i.password) setSelected(i);
                  },
                ),
              )}
            </div>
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
                  <FollowButton
                    p={p}
                    storageKey="redbookFollow"
                    label="关注"
                    followingLabel="星标关注"
                    className="bh-rb-follow"
                  />
                  <button>发私信</button>
                </div>
              </section>
              <nav className="bh-rb-tabs" aria-label="小红书标签">
                <button className="on">笔记</button>
                <button>收藏</button>
                <button>赞过</button>
              </nav>
              <div className="bh-rb-grid">
                {userPosts.map((post, n) =>
                  card(
                    post.id,
                    post.title || post.body || "我的笔记",
                    postMedia(post, notes),
                    "爱丽",
                    liked.includes(post.id) ? "1" : "0",
                    n % 3 === 1,
                    () => setUserSelected(post),
                  ),
                )}
                {notes.map((i, n) =>
                  card(
                    i.id,
                    i.title,
                    safeMedia(i.media),
                    "BAEKHYUN",
                    meta(i, "likeLabel", String(i.likes)),
                    n % 3 === 1,
                    () => {
                      openItem(p, i);
                      if (!p.creator && !i.password) setSelected(i);
                    },
                  ),
                )}
              </div>
            </>
          )}
        </div>
      )}
      <nav className="bh-bottom-nav" aria-label="小红书导航">
        <button
          className={view === "discover" ? "on" : ""}
          aria-pressed={view === "discover"}
          onClick={() => setView("discover")}
        >
          <House size={23} />
          首页
        </button>
        <button aria-label="发布笔记" onClick={() => setView("compose")}>
          <span className="bh-nav-plus">
            <Plus size={21} />
          </span>
        </button>
        <button
          className={view === "profile" ? "on" : ""}
          aria-pressed={view === "profile"}
          onClick={() => setView("profile")}
        >
          <CircleUser size={23} />
          我
        </button>
      </nav>
    </div>
  );
}

export function DouyinSkin(p: Props) {
  const [view, setView] = useState<"home" | "friends" | "compose" | "messages" | "profile">("home");
  const [selected, setSelected] = useState<Item | null>(null);
  const [realVideos, setRealVideos] = useState<
    import("../douyinVideos").DouyinVideo[]
  >([]);
  const [selectedVideo, setSelectedVideo] = useState<
    import("../douyinVideos").DouyinVideo | null
  >(null);
  useEffect(() => {
    let alive = true;
    void import("../douyinVideos").then((m) => {
      if (alive) setRealVideos(m.douyinVideos);
    });
    return () => {
      alive = false;
    };
  }, []);
  const [sessionVideos, setSessionVideos] = useState<Record<string, string>>({});
  const { liked, toggle } = useLiked(p, "douyinLiked");
  const { posts: userPosts, publish } = useUserPosts(p, "douyinUserPosts");
  const profile = p.items.find((i) => meta(i, "profile") === "true");
  const works = p.items.filter(
    (i) => meta(i, "profile") !== "true" && safeMedia(i.media),
  );
  const captions = [
    "자기야 이거 봐봐!!ㅎㅎ",
    "오늘 무대 어땠어??",
    "나랑 놀자!!!",
    "보고싶다 ㅜㅜ",
    "배부르다아아아~~~~",
  ];
  const realSlides: VideoSlide[] = realVideos.map((v) => ({
    id: v.id,
    img: v.poster,
    videoUrl: v.src,
    author: meta(profile, "displayName", "BAEKHYUN"),
    caption: v.caption,
    music: "BAEKHYUN · " + v.title,
    likeLabel: v.likeLabel,
    seedComments: v.seedComments,
  }));
  const slides: VideoSlide[] = [
    ...realSlides,
    ...userPosts.map((post) => ({
      id: post.id,
      img: postMedia(post, works),
      videoUrl: sessionVideos[post.id],
      author: "爱丽",
      caption: post.body || post.title || "我发布的视频",
      music: "BAEKHYUN · 原声",
      likeLabel: liked.includes(post.id) ? "1" : "0",
    })),
    ...works.map((i, n) => ({
      id: i.id,
      img: safeMedia(i.media),
      author: meta(profile, "displayName", "BAEKHYUN"),
      caption: `${i.title} ${captions[n % captions.length]}`,
      music: "BAEKHYUN · " + i.title,
      likeLabel: meta(i, "likeLabel", String(i.likes)),
    })),
  ];
  const nav = [
    { key: "home" as const, label: "首页", Icon: House },
    { key: "friends" as const, label: "朋友", Icon: Users },
    { key: "messages" as const, label: "消息", Icon: MessageSquareText },
    { key: "profile" as const, label: "我", Icon: CircleUser },
  ];
  return (
    <div className="catalog-skin bh-ui bh-douyin">
      {view !== "home" && view !== "friends" && (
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
      )}
      {(view === "home" || view === "friends") && (
        <VideoFeed
          p={p}
          slides={slides}
          liked={liked}
          toggleLike={toggle}
          commentKey="douyinComments"
        />
      )}
      {view === "compose" && (
        <Composer
          items={works}
          allowVideo
          placeholder="写文案… #伯贤 #爱丽日常"
          onClose={() => setView("home")}
          onPublish={(post, objectUrl) => {
            if (objectUrl)
              setSessionVideos((v) => ({ ...v, [post.id]: objectUrl }));
            publish(post);
            setView("home");
          }}
        />
      )}
      {view === "messages" && (
        <div className="bh-scroll bh-dy-scroll">
          <p className="bh-empty">너꺼 刚更新了作品，去首页看看吧 ㅎㅎ</p>
          <p className="bh-empty">还没有私信消息</p>
        </div>
      )}
      {view === "profile" && selectedVideo && (
        <div className="bh-dy-video-detail">
          <button
            className="bh-dy-video-back"
            aria-label="返回主页"
            onClick={() => setSelectedVideo(null)}
          >
            <ArrowLeft size={23} />
          </button>
          <VideoFeed
            p={p}
            slides={realSlides.filter((x) => x.id === selectedVideo.id)}
            liked={liked}
            toggleLike={toggle}
            commentKey="douyinComments"
          />
        </div>
      )}
      {view === "profile" && !selectedVideo && (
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
                  <FollowButton
                    p={p}
                    storageKey="douyinFollow"
                    label="关注"
                    followingLabel="特别关注"
                    className="bh-dy-follow"
                  />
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
                {realVideos.map((v) => (
                  <button
                    key={v.id}
                    aria-label={v.title}
                    onClick={() => setSelectedVideo(v)}
                  >
                    <img src={v.poster} alt="" loading="lazy" />
                    <span>
                      <Heart size={13} fill="#fff" color="#fff" />
                      {v.likeLabel}
                    </span>
                  </button>
                ))}
                {userPosts.map((post) => (
                  <button
                    key={post.id}
                    aria-label={post.body || "我发布的视频"}
                    onClick={() => setView("home")}
                  >
                    {postMedia(post, works) ? (
                      <img src={postMedia(post, works)} alt="" loading="lazy" />
                    ) : (
                      <span className="bh-user-post-badge">
                        {post.kind === "video" ? "视频" : post.body}
                      </span>
                    )}
                    <span>
                      <Heart size={13} fill="#fff" color="#fff" />
                      {liked.includes(post.id) ? 1 : 0}
                    </span>
                  </button>
                ))}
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
      )}
      <nav className="bh-bottom-nav" aria-label="抖音导航">
        {nav.slice(0, 2).map(({ key, label, Icon }) => (
          <button
            key={key}
            className={view === key ? "on" : ""}
            aria-pressed={view === key}
            onClick={() => setView(key)}
          >
            <Icon size={23} />
            {label}
          </button>
        ))}
        <button aria-label="发布视频" onClick={() => setView("compose")}>
          <span className="bh-nav-plus">
            <Plus size={21} />
          </span>
        </button>
        {nav.slice(2).map(({ key, label, Icon }) => (
          <button
            key={key}
            className={view === key ? "on" : ""}
            aria-pressed={view === key}
            onClick={() => setView(key)}
          >
            <Icon size={23} />
            {label}
          </button>
        ))}
      </nav>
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
