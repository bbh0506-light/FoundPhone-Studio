import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Phone } from "../Phone";
import { validateWork, type Work } from "../schema";
import "../styles.css";
import "./player.css";

// Deep links: ?app=delivery (外卖) / taobao / wallet / games / tickets /
// video / wallpaper / photos / phone ... opens that app right after unlock.
export function deepLinkApp(search: string): string {
  const app = new URLSearchParams(search).get("app") ?? "";
  return /^[a-z][a-z0-9-]{0,40}$/.test(app) ? app : "";
}

function StoryPlayer() {
  const [work, setWork] = useState<Work | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    // Force the service worker to check for a new version on every open
    // and reload once when a new worker takes over, so an old cached
    // bundle/work.json never keeps her on an old revision.
    if ("serviceWorker" in navigator) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
      void navigator.serviceWorker
        .getRegistrations()
        .then((regs) =>
          Promise.all(
            regs.map(async (reg) => {
              await reg.update().catch(() => undefined);
              reg.waiting?.postMessage({ type: "SKIP_WAITING" });
            }),
          ),
        )
        .catch(() => undefined);
    }
    const abort = new AbortController();
    const params = new URLSearchParams(location.search);
    const file =
      params.get("preview") === "test"
        ? "./test-work.json"
        : params.get("template") === "blank"
          ? "./blank-work.json"
          : "./work.json";
    fetch(file, { signal: abort.signal, cache: "no-cache" })
      .then((r) => {
        if (!r.ok) throw Error("缺少作品文件，请运行 npm run story:build");
        return r.json();
      })
      .then((x) => {
        const w = validateWork(x);
        document.title =
          w.title === "捡手机" ? "捡手机" : w.title + " · 捡手机";
        setWork(w);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(String(e));
      });
    return () => abort.abort();
  }, []);
  return (
    <main className="story-runtime">
      {work ? (
        <Phone work={work} deepLinkApp={deepLinkApp(location.search)} />
      ) : (
        <p role="status">{error || "正在打开手机…"}</p>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<StoryPlayer />);
