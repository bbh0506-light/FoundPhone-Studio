import { useEffect, useState } from "react";

// Shared, persistent "life" state for the phone's everyday apps (wallet,
// shopping, delivery, red packets, part-time games, concert tickets).
// Stored in localStorage under a stable key that never includes the story
// revision, so updating the story never wipes the player's money or orders.
export type LedgerEntry = {
  id: string;
  label: string;
  amount: number;
  time: string;
};
export type ShopOrder = {
  id: string;
  items: string[];
  total: number;
  time: string;
};
export type FoodOrder = {
  id: string;
  shop: string;
  items: string[];
  total: number;
  placedAt: number;
  notified: boolean;
};
export type RedPacket = {
  id: string;
  theme: string;
  blessing: string;
  sent: number;
  received: number;
  time: string;
};
export type LifeState = {
  balance: number;
  ledger: LedgerEntry[];
  shopOrders: ShopOrder[];
  foodOrders: FoodOrder[];
  redPackets: RedPacket[];
  gameBest: Record<string, number>;
  gamePlays: Record<string, number>;
  ticketApplied: string[];
  ticketResults: Record<string, boolean>;
  ticketsOwned: { showId: string; seat: string; code: string }[];
};
const KEY = "baekhyun-phone-life-v1";
export const FOOD_STAGES = ["已接单", "制作中", "配送中", "已到达"];
export function foodStage(order: FoodOrder, now = Date.now()): number {
  const elapsed = (now - order.placedAt) / 1000;
  if (elapsed >= 90) return 3;
  if (elapsed >= 50) return 2;
  if (elapsed >= 20) return 1;
  return 0;
}
function initialLife(): LifeState {
  return {
    balance: 5060,
    ledger: [
      { id: "welcome", label: "哥哥赠送的啵币", amount: 5060, time: "10月25日" },
    ],
    shopOrders: [],
    foodOrders: [],
    redPackets: [],
    gameBest: {},
    gamePlays: {},
    ticketApplied: [],
    ticketResults: {},
    ticketsOwned: [],
  };
}
export function loadLife(): LifeState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialLife();
    const parsed = JSON.parse(raw) as Partial<LifeState>;
    return { ...initialLife(), ...parsed };
  } catch {
    return initialLife();
  }
}
export function saveLife(state: LifeState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full/blocked: keep playing in memory
  }
  window.dispatchEvent(new CustomEvent("baekhyun-life-changed"));
}
export function useLifeState(): [
  LifeState,
  (fn: (draft: LifeState) => void) => void,
] {
  const [state, setState] = useState<LifeState>(loadLife);
  useEffect(() => {
    const sync = () => setState(loadLife());
    window.addEventListener("baekhyun-life-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("baekhyun-life-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const update = (fn: (draft: LifeState) => void) => {
    const next = structuredClone(loadLife());
    fn(next);
    saveLife(next);
    setState(next);
  };
  return [state, update];
}
export function addLedger(
  draft: LifeState,
  label: string,
  amount: number,
) {
  draft.balance += amount;
  draft.ledger = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      amount,
      time: "10月25日 09:41",
    },
    ...draft.ledger,
  ].slice(0, 100);
}
export function phoneBanner(text: string) {
  window.dispatchEvent(
    new CustomEvent("baekhyun-phone-banner", { detail: text }),
  );
}
