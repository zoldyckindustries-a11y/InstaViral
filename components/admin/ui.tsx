"use client";

import type { Order, OrderStatus } from "@/lib/db";
import type { ProductKind } from "@/lib/plans";

export const api = async <T,>(url: string, init?: RequestInit & { body?: string }): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
  });
  if (response.status === 401) {
    window.dispatchEvent(new Event("admin:logout"));
    throw new Error("Sessão expirada. Entre novamente.");
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || `Erro ${response.status}`);
  return data;
};

export const usd = (n: unknown) =>
  `$${Number(n ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (n: unknown) => Number(n ?? 0).toLocaleString("pt-BR");
export const dateTime = (ms: unknown) =>
  ms ? new Date(Number(ms)).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";

export const STATUS_META: Record<OrderStatus, { label: string; classes: string }> = {
  pending: { label: "Aguardando pagamento", classes: "border-white/15 bg-white/5 text-white/65" },
  paid: { label: "Pago · na fila", classes: "border-sky-500/30 bg-sky-500/15 text-sky-300" },
  manual: { label: "Entrega manual", classes: "border-violet-500/35 bg-violet-500/15 text-violet-300" },
  dispatching: { label: "Enviando", classes: "border-amber-500/30 bg-amber-500/15 text-amber-300" },
  dispatched: { label: "Enviado · em andamento", classes: "border-teal-500/30 bg-teal-500/15 text-teal-300" },
  completed: { label: "Concluído", classes: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300" },
  dispatch_error: { label: "Erro no envio", classes: "border-red-500/30 bg-red-500/15 text-red-300" },
  refunded: { label: "Estornado", classes: "border-orange-500/30 bg-orange-500/15 text-orange-300" },
  canceled: { label: "Cancelado", classes: "border-white/10 bg-white/[0.03] text-white/40" },
};

export const PRODUCT_META: Record<ProductKind, { label: string; icon: string }> = {
  followers: { label: "Seguidores", icon: "👥" },
  likes: { label: "Curtidas", icon: "♥" },
  views: { label: "Views", icon: "▶" },
  protection: { label: "Proteção", icon: "🛡" },
  shield: { label: "Shield", icon: "🛡" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.pending;
  return (
    <span className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.classes}`}>
      {meta.label}
    </span>
  );
}

export function describeOrder(o: Pick<Order, "product" | "followers" | "plan_slug" | "niche" | "kind">) {
  const product = PRODUCT_META[o.product ?? "followers"] ?? PRODUCT_META.followers;
  const qty = o.followers ? `${num(o.followers)} ` : "";
  const niche = o.product === "followers" && o.kind === "main" ? (o.niche === "nichado" ? " · nichado" : " · misto") : "";
  return `${product.icon} ${qty}${product.label.toLowerCase()}${niche}`;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-white/10 bg-[#120e1c] ${className}`}>{children}</div>;
}

export function Kpi({
  label,
  value,
  hint,
  tone = "text-white",
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: string;
}) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-bold tracking-wider text-white/45 uppercase">{label}</p>
      <p className={`tabular mt-1.5 text-2xl font-extrabold ${tone}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-white/50">{hint}</p>}
    </Card>
  );
}

export function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="text-white/40">sem período anterior</span>;
  const pct = ((now - before) / before) * 100;
  return (
    <span className={pct >= 0 ? "text-emerald-400" : "text-red-400"}>
      {pct >= 0 ? "▲" : "▼"} {Math.abs(pct).toFixed(0)}% vs período anterior
    </span>
  );
}

export function SectionTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-extrabold tracking-wide text-white/85 uppercase">{title}</h2>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="p-8 text-center text-sm text-white/45">{children}</p>;
}

export function Notice({ message, onClose }: { message: { text: string; tone: "ok" | "warn" } | null; onClose: () => void }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className={`mb-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
        message.tone === "ok"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
      }`}
    >
      <span>{message.text}</span>
      <button type="button" onClick={onClose} className="cursor-pointer text-white/50 hover:text-white" aria-label="Fechar aviso">
        ×
      </button>
    </div>
  );
}

export const chip = (active: boolean) =>
  `inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
    active
      ? "border-pink-500/50 bg-gradient-to-r from-purple-600 to-pink-600 text-white"
      : "border-white/10 bg-white/[0.04] text-white/65 hover:border-white/25 hover:text-white"
  }`;

export const smallBtn =
  "cursor-pointer rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-white/85 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40";
export const accentBtn =
  "cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";
