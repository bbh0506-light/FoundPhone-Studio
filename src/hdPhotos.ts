import { useEffect, useState } from "react";
// HD album photos (original bytes, base64) stored as text files so the
// story JSON stays small enough to publish; loaded lazily per photo.
const modules = import.meta.glob<string>("./album-photos/*.txt", {
  query: "?raw",
  import: "default",
});
const cache = new Map<string, Promise<string>>();
export function loadHdPhoto(media: string): Promise<string> {
  const id = media.replace(/^hdphoto:/, "");
  let pending = cache.get(id);
  if (!pending) {
    const load = modules[`./album-photos/${id}.txt`];
    pending = load
      ? load().then((b64) => `data:image/jpeg;base64,${b64}`)
      : Promise.resolve("");
    cache.set(id, pending);
  }
  return pending;
}
export const isHdPhoto = (media: string) => media.startsWith("hdphoto:");
export function useResolvedMedia(media: string, fallback: string): string {
  const [src, setSrc] = useState(fallback);
  useEffect(() => {
    if (!isHdPhoto(media)) {
      setSrc(fallback);
      return;
    }
    let alive = true;
    void loadHdPhoto(media).then((resolved) => {
      if (alive && resolved) setSrc(resolved);
    });
    return () => {
      alive = false;
    };
  }, [media, fallback]);
  return src;
}
