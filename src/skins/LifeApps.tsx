import { useEffect, useRef, useState } from "react";
import type { SkinProps } from "../AppSkins";
import {
  addLedger,
  FOOD_STAGES,
  foodStage,
  phoneBanner,
  useLifeState,
} from "../lifeState";
import "./life-apps.css";

type Props = SkinProps;
function Shell({
  title,
  children,
  onBack,
}: {
  title: string;
  children: React.ReactNode;
  onBack: () => void;
}) {
  return (
    <div className="life-app">
      <header className="life-header">
        <button aria-label="返回桌面" onClick={onBack}>
          ‹
        </button>
        <strong>{title}</strong>
        <span />
      </header>
      <div className="life-scroll">{children}</div>
    </div>
  );
}
// Album photos (HD originals) live in work.json; fetch once and reuse as
// covers/wallpapers so no extra media is embedded for these apps.
let albumCache: Promise<string[]> | null = null;
function loadAlbumPhotos(): Promise<string[]> {
  albumCache ??= fetch(new URL("work.json", document.baseURI))
    .then((r) => r.json())
    .then(async (work: { data?: { photos?: { media?: string }[] } }) => {
      const { isHdPhoto, loadHdPhoto } = await import("../hdPhotos");
      const list = (work.data?.photos ?? []).map((p) => p.media ?? "");
      return Promise.all(
        list.map((m) =>
          m.startsWith("data:image/")
            ? m
            : isHdPhoto(m)
              ? loadHdPhoto(m)
              : "",
        ),
      ).then((resolved) => resolved.filter(Boolean));
    })
    .catch(() => []);
  return albumCache;
}
function useAlbumPhotos(): string[] {
  const [photos, setPhotos] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    void loadAlbumPhotos().then((list) => {
      if (alive) setPhotos(list);
    });
    return () => {
      alive = false;
    };
  }, []);
  return photos;
}

export function VideoAppSkin(p: Props) {
  const [url, setUrl] = useState("");
  const open = (target: string) =>
    window.open(target, "_blank", "noopener,noreferrer");
  const links: [string, string, string][] = [
    [
      "YouTube · 搜伯贤",
      "舞台 / MV / 直拍",
      "https://www.youtube.com/results?search_query=Baekhyun",
    ],
    [
      "哔哩哔哩 · 搜伯贤",
      "舞台 / 综艺 / 饭拍",
      "https://search.bilibili.com/all?keyword=%E8%BE%B9%E4%BC%AF%E8%B4%A4",
    ],
    ["YouTube 首页", "打开网页", "https://www.youtube.com"],
    ["哔哩哔哩首页", "打开网页", "https://www.bilibili.com"],
  ];
  return (
    <Shell title="视频" onBack={p.onBack}>
      <p className="life-hint">点一下直接打开网页看视频 🎬</p>
      {links.map(([name, sub, target]) => (
        <button key={name} className="life-row" onClick={() => open(target)}>
          <span className="life-row-icon">▶</span>
          <span>
            <strong>{name}</strong>
            <small>{sub}</small>
          </span>
          <em>打开</em>
        </button>
      ))}
      <div className="life-card">
        <strong>输入网址打开</strong>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="例如 bilibili.com"
          inputMode="url"
        />
        <button
          className="life-primary"
          onClick={() => {
            const value = url.trim();
            if (!value) return;
            open(/^https?:\/\//.test(value) ? value : `https://${value}`);
          }}
        >
          打开网页
        </button>
      </div>
    </Shell>
  );
}

const RED_THEMES: [string, string][] = [
  ["圣诞快乐🎄", "메리 크리스마스 자기야❤️"],
  ["春节快乐🧧", "새해 복 많이 받아 자기야"],
  ["生日快乐🎂0506", "생일 축하해 자기야!!!"],
  ["情人节快乐💝", "사랑해 자기야 뽀뽀"],
  ["平安夜快乐🎁", "오늘 밤 열시에 만나자!!"],
];
export function WalletAppSkin(p: Props) {
  const [life, update] = useLifeState();
  const [theme, setTheme] = useState(0);
  const [amount, setAmount] = useState("52");
  const [blessing, setBlessing] = useState("圣诞快乐，宝贝❤️");
  const [opened, setOpened] = useState<string>("");
  const send = () => {
    const value = Math.max(1, Math.floor(Number(amount) || 0));
    if (value > life.balance) {
      phoneBanner("钱包：啵币不够啦，去打工赚一点吧");
      return;
    }
    const back = value + 10 + Math.floor(Math.random() * 90);
    update((d) => {
      addLedger(d, `发红包 · ${RED_THEMES[theme][0]}`, -value);
      addLedger(d, "哥哥回的红包🧧", back);
      d.redPackets = [
        {
          id: `${Date.now()}`,
          theme: RED_THEMES[theme][0],
          blessing,
          sent: value,
          received: back,
          time: "10月25日 09:41",
        },
        ...d.redPackets,
      ];
    });
    setOpened(`哥哥拆了你的红包，又回了你 ${back} 啵币🧧 ${RED_THEMES[theme][1]}`);
  };
  return (
    <Shell title="钱包" onBack={p.onBack}>
      <div className="life-balance">
        <small>啵币余额</small>
        <strong>{life.balance.toLocaleString()}</strong>
        <span>购物 · 外卖 · 门票 · 红包都能用</span>
      </div>
      <div className="life-card life-redpacket">
        <strong>🧧 发红包给哥哥</strong>
        <div className="life-chips">
          {RED_THEMES.map(([name], i) => (
            <button
              key={name}
              className={theme === i ? "on" : ""}
              onClick={() => setTheme(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="numeric"
          aria-label="红包金额（啵币）"
        />
        <input
          value={blessing}
          onChange={(e) => setBlessing(e.target.value)}
          aria-label="祝福语"
        />
        <button className="life-primary red" onClick={send}>
          塞进红包发送
        </button>
        {opened && <p className="life-opened">{opened}</p>}
      </div>
      <h3 className="life-section">红包记录</h3>
      {life.redPackets.length === 0 && (
        <p className="life-hint">还没有红包记录，过节给哥哥发一个吧</p>
      )}
      {life.redPackets.map((r) => (
        <div key={r.id} className="life-row static">
          <span className="life-row-icon">🧧</span>
          <span>
            <strong>
              {r.theme} · {r.blessing}
            </strong>
            <small>
              发出 {r.sent} · 哥哥回 {r.received} 啵币
            </small>
          </span>
        </div>
      ))}
      <h3 className="life-section">流水</h3>
      {life.ledger.map((entry) => (
        <div key={entry.id} className="life-row static">
          <span>
            <strong>{entry.label}</strong>
            <small>{entry.time}</small>
          </span>
          <em className={entry.amount > 0 ? "plus" : ""}>
            {entry.amount > 0 ? "+" : ""}
            {entry.amount}
          </em>
        </div>
      ))}
    </Shell>
  );
}

const PRODUCTS: [string, number, string][] = [
  ["伯贤专辑 · Essence of Reverie", 1280, "💿"],
  ["演唱会小卡套装", 506, "🃏"],
  ["应援棒", 980, "✨"],
  ["圣诞限定徽章", 240, "🎄"],
  ["小狗玩偶", 660, "🐶"],
  ["舞台写真集", 880, "📷"],
  ["fromm 订阅一个月", 420, "💌"],
  ["汉南洞咖啡券", 180, "☕"],
];
export function ShoppingAppSkin(p: Props) {
  const [life, update] = useLifeState();
  const photos = useAlbumPhotos();
  const [cart, setCart] = useState<number[]>([]);
  const total = cart.reduce((sum, i) => sum + PRODUCTS[i][1], 0);
  const checkout = () => {
    if (!cart.length) return;
    if (total > life.balance) {
      phoneBanner("购物：啵币不够啦，去打工赚一点吧");
      return;
    }
    const items = cart.map((i) => PRODUCTS[i][0]);
    update((d) => {
      addLedger(d, "购物结算", -total);
      d.shopOrders = [
        { id: `${Date.now()}`, items, total, time: "10月25日 09:41" },
        ...d.shopOrders,
      ];
    });
    setCart([]);
    phoneBanner("购物：下单成功，哥哥帮你打包好啦🎁");
  };
  return (
    <Shell title="购物" onBack={p.onBack}>
      <p className="life-hint">余额 {life.balance.toLocaleString()} 啵币</p>
      <div className="life-grid">
        {PRODUCTS.map(([name, price, emoji], i) => (
          <div key={name} className="life-product">
            {photos[i % Math.max(photos.length, 1)] ? (
              <img src={photos[i % photos.length]} alt="" />
            ) : (
              <span className="life-product-emoji">{emoji}</span>
            )}
            <strong>{name}</strong>
            <small>{price} 啵币</small>
            <button onClick={() => setCart((c) => [...c, i])}>
              加入购物车
            </button>
          </div>
        ))}
      </div>
      <div className="life-card">
        <strong>购物车（{cart.length} 件）</strong>
        {cart.length === 0 && <p className="life-hint">购物车还是空的</p>}
        {cart.map((i, k) => (
          <p key={k} className="life-line">
            {PRODUCTS[i][0]} · {PRODUCTS[i][1]} 啵币
          </p>
        ))}
        <button className="life-primary" onClick={checkout}>
          用啵币结算 · {total}
        </button>
      </div>
      <h3 className="life-section">我的订单</h3>
      {life.shopOrders.map((order) => (
        <div key={order.id} className="life-card">
          <strong>{order.items.join("、")}</strong>
          <small>
            {order.time} · {order.total} 啵币 · 已打包待发货
          </small>
        </div>
      ))}
    </Shell>
  );
}

const SHOPS: [string, [string, number][]][] = [
  [
    "哥哥炸鸡店🍗",
    [
      ["原味炸鸡", 320],
      ["甜辣炸鸡", 360],
      ["芝士球", 150],
    ],
  ],
  [
    "圣诞蛋糕房🎂",
    [
      ["草莓圣诞帽蛋糕", 420],
      ["巧克力蛋糕", 380],
    ],
  ],
  [
    "火鸡面小馆🌶️",
    [
      ["火鸡面", 160],
      ["芝士火鸡面", 190],
    ],
  ],
  [
    "鸭舌鸭翅铺🦆",
    [
      ["鸭舌", 210],
      ["鸭翅", 190],
      ["鸭舌鸭翅双拼", 360],
    ],
  ],
];
export function DeliveryAppSkin(p: Props) {
  const [life, update] = useLifeState();
  const [cart, setCart] = useState<{ shop: string; name: string; price: number }[]>([]);
  const [, setTick] = useState(0);
  const total = cart.reduce((sum, i) => sum + i.price, 0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const arrived = life.foodOrders.filter(
      (o) => foodStage(o) === 3 && !o.notified,
    );
    if (!arrived.length) return;
    update((d) => {
      d.foodOrders.forEach((o) => {
        if (foodStage(o) === 3) o.notified = true;
      });
    });
    phoneBanner(`外卖：${arrived[0].shop} 已到达，快趁热吃🍗`);
  }, [life.foodOrders]);
  const place = () => {
    if (!cart.length) return;
    if (total > life.balance) {
      phoneBanner("外卖：啵币不够啦，去打工赚一点吧");
      return;
    }
    const shop = cart[0].shop;
    const items = cart.map((i) => i.name);
    update((d) => {
      addLedger(d, `外卖 · ${shop}`, -total);
      d.foodOrders = [
        {
          id: `${Date.now()}`,
          shop,
          items,
          total,
          placedAt: Date.now(),
          notified: false,
        },
        ...d.foodOrders,
      ];
    });
    setCart([]);
    phoneBanner(`外卖：${shop} 已接单，哥哥在给你做啦`);
  };
  return (
    <Shell title="外卖" onBack={p.onBack}>
      <p className="life-hint">
        余额 {life.balance.toLocaleString()} 啵币 · 配送到汉南洞
      </p>
      {SHOPS.map(([shop, dishes]) => (
        <div key={shop} className="life-card">
          <strong>{shop}</strong>
          {dishes.map(([name, price]) => (
            <div key={name} className="life-line-row">
              <span>
                {name} · {price} 啵币
              </span>
              <button
                onClick={() =>
                  setCart((c) => [...c, { shop, name, price }])
                }
              >
                + 加入
              </button>
            </div>
          ))}
        </div>
      ))}
      <div className="life-card">
        <strong>餐篮（{cart.length} 样）</strong>
        {cart.map((item, i) => (
          <p key={i} className="life-line">
            {item.shop} · {item.name}
          </p>
        ))}
        <button className="life-primary" onClick={place}>
          下单 · {total} 啵币
        </button>
      </div>
      <h3 className="life-section">配送订单</h3>
      {life.foodOrders.length === 0 && (
        <p className="life-hint">还没有订单，点一份炸鸡吧</p>
      )}
      {life.foodOrders.map((order) => {
        const stage = foodStage(order);
        return (
          <div key={order.id} className="life-card">
            <strong>
              {order.shop} · {order.items.join("、")}
            </strong>
            <div className="life-stages">
              {FOOD_STAGES.map((label, i) => (
                <span key={label} className={i <= stage ? "on" : ""}>
                  {label}
                </span>
              ))}
            </div>
            <small>
              {stage === 3
                ? "已到达门口，快趁热吃🍗"
                : "骑手正在路上，马上就到"}
            </small>
          </div>
        );
      })}
    </Shell>
  );
}

function useGameReward() {
  const [life, update] = useLifeState();
  const today = new Date().toDateString();
  const playsToday = (game: string) => life.gamePlays[`${game}:${today}`] ?? 0;
  const reward = (game: string, coins: number, score: number): string => {
    if (playsToday(game) >= 3) return "今天这个打工次数用完啦，明天再来";
    update((d) => {
      const key = `${game}:${today}`;
      d.gamePlays[key] = (d.gamePlays[key] ?? 0) + 1;
      d.gameBest[game] = Math.max(d.gameBest[game] ?? 0, score);
      addLedger(d, `打工 · ${game}`, coins);
    });
    return `赚到 ${coins} 啵币💰`;
  };
  return { life, playsToday, reward };
}
export function GamesAppSkin(p: Props) {
  const { life, playsToday, reward } = useGameReward();
  const [message, setMessage] = useState("");
  // tap work
  const [taps, setTaps] = useState(0);
  const [tapEnd, setTapEnd] = useState(0);
  const tap = () => {
    const now = Date.now();
    if (!tapEnd || now > tapEnd) {
      setTaps(1);
      setTapEnd(now + 10000);
      setMessage("10 秒内狂点打包蛋糕！");
      return;
    }
    const next = taps + 1;
    setTaps(next);
    if (now > tapEnd - 300) {
      setMessage(reward("打包蛋糕", Math.min(next * 4, 240), next));
      setTapEnd(0);
      setTaps(0);
    }
  };
  // memory flip
  const faces = ["🎂", "🐶", "🎄", "💌"];
  const [deck, setDeck] = useState<string[]>(() =>
    [...faces, ...faces].sort(() => Math.random() - 0.5),
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const flip = (index: number) => {
    if (flipped.includes(index) || matched.includes(index)) return;
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length === 2) {
      if (deck[next[0]] === deck[next[1]]) {
        const done = [...matched, ...next];
        setMatched(done);
        setFlipped([]);
        if (done.length === deck.length) {
          setMessage(reward("记忆翻牌", 160, 4));
          setDeck([...faces, ...faces].sort(() => Math.random() - 0.5));
          setMatched([]);
        }
      } else setTimeout(() => setFlipped([]), 650);
    }
  };
  // reaction
  const [reaction, setReaction] = useState<"idle" | "wait" | "go">("idle");
  const goAt = useRef(0);
  const reactionTap = () => {
    if (reaction === "idle") {
      setReaction("wait");
      setMessage("等变绿了再点…");
      setTimeout(() => {
        goAt.current = Date.now();
        setReaction("go");
      }, 900 + Math.random() * 2200);
    } else if (reaction === "wait") {
      setReaction("idle");
      setMessage("太早啦，再试一次");
    } else {
      const ms = Date.now() - goAt.current;
      setReaction("idle");
      setMessage(
        `${ms}ms！` + reward("反应速度", ms < 350 ? 180 : ms < 550 ? 110 : 60, Math.max(0, 1000 - ms)),
      );
    }
  };
  return (
    <Shell title="打工" onBack={p.onBack}>
      <p className="life-hint">
        余额 {life.balance.toLocaleString()} 啵币 · 每个游戏每天赚 3 次
      </p>
      {message && <p className="life-opened">{message}</p>}
      <div className="life-card">
        <strong>🍰 打包蛋糕（今日 {playsToday("打包蛋糕")}/3 · 最高 {life.gameBest["打包蛋糕"] ?? 0} 个）</strong>
        <button className="life-big-tap" onClick={tap}>
          点我打包 {taps > 0 ? `· ${taps}` : ""}
        </button>
      </div>
      <div className="life-card">
        <strong>🃏 记忆翻牌（今日 {playsToday("记忆翻牌")}/3）</strong>
        <div className="life-memory">
          {deck.map((face, i) => (
            <button key={i} onClick={() => flip(i)}>
              {flipped.includes(i) || matched.includes(i) ? face : "?"}
            </button>
          ))}
        </div>
      </div>
      <div className="life-card">
        <strong>⚡ 反应速度（今日 {playsToday("反应速度")}/3 · 最高 {life.gameBest["反应速度"] ?? 0}）</strong>
        <button
          className={`life-big-tap reaction-${reaction}`}
          onClick={reactionTap}
        >
          {reaction === "go" ? "点！" : reaction === "wait" ? "等一下…" : "开始"}
        </button>
      </div>
    </Shell>
  );
}

const SHOWS: [string, string, string, number][] = [
  ["show-seoul", "BAEKHYUN 演唱会 · 首尔站", "2026-11-14 KSPO DOME", 1280],
  ["show-christmas", "圣诞特别场 · 平安夜", "2026-12-24 汉南洞", 980],
  ["show-birthday", "生日场 0506", "2027-05-06 首尔", 1080],
];
export function TicketsAppSkin(p: Props) {
  const [life, update] = useLifeState();
  const buy = (showId: string, price: number) => {
    if (price > life.balance) {
      phoneBanner("演唱会：啵币不够啦，去打工赚一点吧");
      return;
    }
    const seat = `${1 + Math.floor(Math.random() * 12)}排${1 + Math.floor(Math.random() * 30)}号`;
    update((d) => {
      addLedger(d, "演唱会门票", -price);
      d.ticketsOwned = [
        ...d.ticketsOwned,
        { showId, seat, code: `BH-${showId.slice(5).toUpperCase()}-${seat}` },
      ];
    });
    phoneBanner(`演唱会：购票成功，座位 ${seat}🎫`);
  };
  return (
    <Shell title="演唱会" onBack={p.onBack}>
      <p className="life-hint">
        会员抽选机制：申请抽选 → 公布结果 → 中选购票 · 余额{" "}
        {life.balance.toLocaleString()} 啵币
      </p>
      {SHOWS.map(([id, name, when, price]) => {
        const applied = life.ticketApplied.includes(id);
        const result = life.ticketResults[id];
        const owned = life.ticketsOwned.find((t) => t.showId === id);
        return (
          <div key={id} className="life-card">
            <strong>🎤 {name}</strong>
            <small>
              {when} · {price} 啵币
            </small>
            {owned ? (
              <div className="life-ticket">
                <span>电子票 · {owned.seat}</span>
                <div className="life-qr" aria-label={owned.code}>
                  {Array.from({ length: 49 }, (_, i) => (
                    <i
                      key={i}
                      className={
                        (owned.code.charCodeAt(i % owned.code.length) + i) % 3
                          ? "on"
                          : ""
                      }
                    />
                  ))}
                </div>
                <small>{owned.code}</small>
              </div>
            ) : !applied ? (
              <button
                className="life-primary"
                onClick={() =>
                  update((d) => {
                    d.ticketApplied = [...d.ticketApplied, id];
                  })
                }
              >
                申请会员抽选
              </button>
            ) : result === undefined ? (
              <button
                className="life-primary"
                onClick={() =>
                  update((d) => {
                    d.ticketResults[id] = Math.random() < 0.85;
                  })
                }
              >
                查看抽选结果
              </button>
            ) : result ? (
              <>
                <p className="life-opened">🎉 中选啦！可以购票了</p>
                <button className="life-primary" onClick={() => buy(id, price)}>
                  用啵币购票 · {price}
                </button>
              </>
            ) : (
              <button
                className="life-primary"
                onClick={() =>
                  update((d) => {
                    delete d.ticketResults[id];
                  })
                }
              >
                没中选 ㅜㅜ 再抽一次
              </button>
            )}
          </div>
        );
      })}
      <h3 className="life-section">我的票夹（{life.ticketsOwned.length}）</h3>
      {life.ticketsOwned.length === 0 && (
        <p className="life-hint">还没有票，抽选一场吧</p>
      )}
    </Shell>
  );
}

export function WallpaperAppSkin(p: Props) {
  const photos = useAlbumPhotos();
  const [selected, setSelected] = useState("");
  const [current, setCurrent] = useState(() => {
    try {
      return localStorage.getItem("baekhyun-wallpaper") ?? "";
    } catch {
      return "";
    }
  });
  const apply = (value: string) => {
    try {
      if (value) localStorage.setItem("baekhyun-wallpaper", value);
      else localStorage.removeItem("baekhyun-wallpaper");
    } catch {
      // ignore
    }
    setCurrent(value);
    window.dispatchEvent(new CustomEvent("baekhyun-wallpaper-changed"));
    phoneBanner(value ? "壁纸：已设为锁屏和桌面壁纸" : "壁纸：已恢复原壁纸");
  };
  const preview = selected || current;
  return (
    <Shell title="壁纸" onBack={p.onBack}>
      <p className="life-hint">
        用相册里的高清照片做壁纸，点一张预览，再设为壁纸。你以后发来的截图也能加进来。
      </p>
      {preview && (
        <div className="life-card">
          <img className="life-wallpaper-preview" src={preview} alt="" />
          <button className="life-primary" onClick={() => apply(preview)}>
            设为锁屏和桌面壁纸
          </button>
        </div>
      )}
      <div className="life-grid">
        {photos.map((src, i) => (
          <button
            key={i}
            className={`life-wallpaper-cell ${current === src ? "on" : ""}`}
            onClick={() => setSelected(src)}
            aria-label={`壁纸 ${i + 1}`}
          >
            <img src={src} alt="" loading="lazy" />
            {current === src && <span>使用中</span>}
          </button>
        ))}
      </div>
      {photos.length === 0 && <p className="life-hint">正在加载相册照片…</p>}
      <button className="life-primary ghost" onClick={() => apply("")}>
        恢复原壁纸
      </button>
    </Shell>
  );
}
