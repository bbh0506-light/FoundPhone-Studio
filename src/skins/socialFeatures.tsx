import {
  Bookmark,
  Heart,
  ImagePlus,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Send,
  Share2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { safeMedia, type Item } from "../schema";
import { useSkinState } from "../skinState";
import type { Props } from "./shared";

/* Local social features: publishing, comments and a video feed.
   Everything persists through skin state (the player save); uploaded
   videos play via object URL for the session, captions always persist. */

export type UserPost = {
  id: string;
  title: string;
  body: string;
  mediaId: string;
  mediaData: string;
  kind: "image" | "video" | "text";
};

export function useUserPosts(p: Props, key: string) {
  const [raw, setRaw] = useSkinState<string[]>(p, key, []);
  const posts: UserPost[] = [];
  for (const line of raw) {
    try {
      const v = JSON.parse(line) as UserPost;
      if (v && typeof v.id === "string") posts.push(v);
    } catch {
      // skip malformed
    }
  }
  const publish = (post: UserPost) => setRaw([JSON.stringify(post), ...raw]);
  return { posts, publish };
}

export function postMedia(post: UserPost, items: Item[]): string {
  if (post.mediaData) return post.mediaData;
  const found = items.find((i) => i.id === post.mediaId);
  return found ? safeMedia(found.media) : "";
}

function downscaleImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 760 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => resolve("");
    img.src = url;
  });
}

export function Composer({
  items,
  allowTitle = false,
  allowVideo = false,
  placeholder = "写点什么…",
  publishLabel = "发布",
  onPublish,
  onClose,
}: {
  items: Item[];
  allowTitle?: boolean;
  allowVideo?: boolean;
  placeholder?: string;
  publishLabel?: string;
  onPublish: (post: UserPost, objectUrl?: string) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaId, setMediaId] = useState("");
  const [mediaData, setMediaData] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const choices = items.filter((i) => safeMedia(i.media));
  const preview =
    mediaData ||
    (mediaId ? safeMedia(choices.find((i) => i.id === mediaId)?.media ?? "") : "");
  const canPublish = Boolean(body.trim() || title.trim() || preview || videoUrl);
  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.type.startsWith("video/")) {
      setVideoUrl(URL.createObjectURL(file));
      setMediaData("");
      setMediaId("");
    } else {
      setMediaData(await downscaleImage(file));
      setVideoUrl("");
      setMediaId("");
    }
  };
  return (
    <div className="social-composer">
      <header>
        <button aria-label="关闭发布" onClick={onClose}>
          <X size={22} />
        </button>
        <strong>发布</strong>
        <button
          className="social-publish"
          disabled={!canPublish}
          onClick={() =>
            onPublish(
              {
                id: "user-" + Date.now(),
                title: title.trim(),
                body: body.trim(),
                mediaId,
                mediaData,
                kind: videoUrl ? "video" : preview ? "image" : "text",
              },
              videoUrl || undefined,
            )
          }
        >
          {publishLabel}
        </button>
      </header>
      {allowTitle && (
        <input
          className="social-title-input"
          aria-label="标题"
          placeholder="加个标题…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      )}
      <textarea
        aria-label="文案"
        placeholder={placeholder}
        value={body}
        rows={4}
        onChange={(e) => setBody(e.target.value)}
      />
      {(preview || videoUrl) && (
        <div className="social-preview">
          {videoUrl ? (
            <video src={videoUrl} controls playsInline />
          ) : (
            <img src={preview} alt="" />
          )}
          <button
            aria-label="移除所选媒体"
            onClick={() => {
              setMediaData("");
              setMediaId("");
              setVideoUrl("");
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <p className="social-picker-label">选一张照片</p>
      <div className="social-picker">
        <button
          className="social-upload"
          aria-label={allowVideo ? "从本机选照片或视频" : "从本机选照片"}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus size={24} />
          <small>{allowVideo ? "照片/视频" : "本机照片"}</small>
        </button>
        {choices.map((i) => (
          <button
            key={i.id}
            aria-label={"选择" + i.title}
            aria-pressed={mediaId === i.id}
            className={mediaId === i.id ? "on" : ""}
            onClick={() => {
              setMediaId(i.id);
              setMediaData("");
              setVideoUrl("");
            }}
          >
            <img src={safeMedia(i.media)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        hidden
        aria-label="选择文件"
        onChange={(e) => void pickFile(e.target.files?.[0])}
      />
    </div>
  );
}

export function useComments(p: Props, key: string) {
  const [raw, setRaw] = useSkinState<string[]>(p, key, []);
  const list = (itemId: string) =>
    raw
      .map((line) => {
        try {
          return JSON.parse(line) as [string, string];
        } catch {
          return null;
        }
      })
      .filter((v): v is [string, string] => Boolean(v) && v![0] === itemId)
      .map((v) => v[1]);
  const add = (itemId: string, text: string) => {
    if (text.trim()) setRaw([...raw, JSON.stringify([itemId, text.trim()])]);
  };
  return { list, add };
}

export function CommentSection({
  p,
  storageKey,
  itemId,
  seed = [],
}: {
  p: Props;
  storageKey: string;
  itemId: string;
  seed?: string[];
}) {
  const comments = useComments(p, storageKey);
  const [draft, setDraft] = useState("");
  const mine = comments.list(itemId);
  return (
    <div className="social-comments">
      {[...seed, ...mine].map((text, n) => (
        <p key={n}>
          <b>{n < seed.length ? "爱丽" : "我"}</b> {text}
        </p>
      ))}
      {!seed.length && !mine.length && (
        <p className="social-empty">还没有评论，来抢沙发吧</p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          comments.add(itemId, draft);
          setDraft("");
        }}
      >
        <input
          aria-label="写评论"
          placeholder="说点什么…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button aria-label="发送评论" disabled={!draft.trim()}>
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}

export function FollowButton({
  p,
  storageKey,
  label = "关注",
  followingLabel = "已关注",
  className = "",
}: {
  p: Props;
  storageKey: string;
  label?: string;
  followingLabel?: string;
  className?: string;
}) {
  const [state, setState] = useSkinState<string>(p, storageKey, "following");
  const following = state === "following";
  return (
    <button
      className={className + (following ? " is-following" : "")}
      aria-pressed={following}
      onClick={() => setState(following ? "follow" : "following")}
    >
      {following ? followingLabel : label}
    </button>
  );
}

export type VideoSlide = {
  id: string;
  img: string;
  videoUrl?: string;
  author: string;
  caption: string;
  music: string;
  likeLabel: string;
  seedComments?: string[];
};

export function VideoFeed({
  p,
  slides,
  liked,
  toggleLike,
  commentKey,
}: {
  p: Props;
  slides: VideoSlide[];
  liked: string[];
  toggleLike: (id: string) => void;
  commentKey: string;
}) {
  const [paused, setPaused] = useState<string[]>([]);
  const [burst, setBurst] = useState("");
  const [drawer, setDrawer] = useState("");
  const [share, setShare] = useState("");
  const [active, setActive] = useState("");
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const feedRef = useRef<HTMLDivElement>(null);
  const comments = useComments(p, commentKey);
  // Only the slide mostly on screen plays; others pause.
  useEffect(() => {
    const root = feedRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive((e.target as HTMLElement).dataset.slideId ?? "");
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-slide-id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [slides.length]);
  useEffect(() => {
    feedRef.current
      ?.querySelectorAll<HTMLVideoElement>("video[data-slide-id]")
      .forEach((el) => {
        const id = el.dataset.slideId ?? "";
        el.muted = muted;
        if (id === active && !paused.includes(id))
          void el.play().catch(() => undefined);
        else el.pause();
      });
  }, [active, paused, muted, slides.length]);
  const [collected, setCollected] = useSkinState<string[]>(
    p,
    commentKey + "Collected",
    [],
  );
  const lastTap = useRef(0);
  const tap = (slide: VideoSlide) => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      if (!liked.includes(slide.id)) toggleLike(slide.id);
      setBurst(slide.id);
      setTimeout(() => setBurst(""), 700);
    } else {
      setPaused((prev) =>
        prev.includes(slide.id)
          ? prev.filter((x) => x !== slide.id)
          : [...prev, slide.id],
      );
    }
    lastTap.current = now;
  };
  return (
    <div className="video-feed" ref={feedRef}>
      {slides.map((slide) => {
        const isPaused = paused.includes(slide.id);
        return (
          <section className="video-slide" key={slide.id} data-slide-id={slide.id}>
            <button
              className="video-stage"
              aria-label={isPaused ? "播放" : "暂停"}
              onClick={() => tap(slide)}
            >
              {slide.videoUrl ? (
                <video
                  src={slide.videoUrl}
                  poster={slide.img || undefined}
                  loop
                  playsInline
                  muted={muted}
                  data-slide-id={slide.id}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    if (el.duration)
                      setProgress((prev) => ({
                        ...prev,
                        [slide.id]: el.currentTime / el.duration,
                      }));
                  }}
                />
              ) : slide.img ? (
                <img
                  src={slide.img}
                  alt=""
                  className={"video-kenburns" + (isPaused ? " paused" : "")}
                />
              ) : (
                <span className="video-placeholder">{slide.caption}</span>
              )}
              {isPaused && (
                <span className="video-play-icon">
                  <Play size={54} fill="#fff" color="#fff" />
                </span>
              )}
              {burst === slide.id && (
                <span className="video-heart-burst">
                  <Heart size={92} fill="#fe2c55" color="#fe2c55" />
                </span>
              )}
            </button>
            <div className="video-rail">
              <button
                aria-label="点赞"
                aria-pressed={liked.includes(slide.id)}
                onClick={() => toggleLike(slide.id)}
              >
                <Heart
                  size={34}
                  fill={liked.includes(slide.id) ? "#fe2c55" : "#fff"}
                  color={liked.includes(slide.id) ? "#fe2c55" : "#fff"}
                />
                <small>{slide.likeLabel}</small>
              </button>
              <button aria-label="评论" onClick={() => setDrawer(slide.id)}>
                <MessageCircle size={32} fill="#fff" color="#fff" />
                <small>
                  {(slide.seedComments?.length ?? 2) +
                    comments.list(slide.id).length}
                </small>
              </button>
              {slide.videoUrl && (
                <button
                  aria-label={muted ? "打开声音" : "静音"}
                  aria-pressed={!muted}
                  onClick={() => setMuted((m) => !m)}
                >
                  {muted ? <VolumeX size={30} /> : <Volume2 size={30} />}
                  <small>{muted ? "静音" : "声音"}</small>
                </button>
              )}
              <button
                aria-label="收藏"
                aria-pressed={collected.includes(slide.id)}
                onClick={() =>
                  setCollected(
                    collected.includes(slide.id)
                      ? collected.filter((x) => x !== slide.id)
                      : [...collected, slide.id],
                  )
                }
              >
                <Bookmark
                  size={31}
                  fill={collected.includes(slide.id) ? "#f7c948" : "#fff"}
                  color={collected.includes(slide.id) ? "#f7c948" : "#fff"}
                />
                <small>收藏</small>
              </button>
              <button aria-label="分享" onClick={() => setShare(slide.id)}>
                <Share2 size={31} color="#fff" />
                <small>分享</small>
              </button>
            </div>
            <div className="video-caption">
              <b>@{slide.author}</b>
              <p>{slide.caption}</p>
              <p className="video-music">
                <Music2 size={14} />
                <span>
                  <i>{slide.music} · {slide.music}</i>
                </span>
              </p>
            </div>
            <div className={"video-progress" + (isPaused ? " paused" : "")}>
              {slide.videoUrl ? (
                <i
                  style={{
                    animation: "none",
                    transform: `scaleX(${progress[slide.id] ?? 0})`,
                  }}
                />
              ) : (
                <i />
              )}
            </div>
          </section>
        );
      })}
      {drawer && (
        <div className="social-drawer-wrap" onClick={() => setDrawer("")}>
          <div
            className="social-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <strong>评论</strong>
              <button aria-label="关闭评论" onClick={() => setDrawer("")}>
                <X size={20} />
              </button>
            </header>
            <CommentSection
              p={p}
              storageKey={commentKey}
              itemId={drawer}
              seed={
                slides.find((x) => x.id === drawer)?.seedComments ?? [
                  "哥哥好帅!!!",
                  "자기야 看到了吗 ㅎㅎ",
                ]
              }
            />
          </div>
        </div>
      )}
      {share && (
        <div className="social-drawer-wrap" onClick={() => setShare("")}>
          <div className="social-drawer" onClick={(e) => e.stopPropagation()}>
            <header>
              <strong>分享到</strong>
              <button aria-label="关闭分享" onClick={() => setShare("")}>
                <X size={20} />
              </button>
            </header>
            <div className="social-share-grid">
              {["너꺼", "KakaoTalk", "fromm", "复制链接"].map((name) => (
                <button key={name} onClick={() => setShare("")}>
                  <span>{name.slice(0, 1)}</span>
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <span hidden>
        <Pause size={1} />
      </span>
    </div>
  );
}
