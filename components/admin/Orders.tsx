"use client";

import { useCallback, useEffect, useState } from "react";
import type { Order, OrderStatus } from "@/lib/db";
import EmailComposeModal from "../EmailComposeModal";
import {
  accentBtn,
  api,
  Card,
  chip,
  dateTime,
  describeOrder,
  Empty,
  Notice,
  PRODUCT_META,
  smallBtn,
  STATUS_META,
  StatusBadge,
  usd,
} from "./ui";

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: "", label: "Todos" },
  { value: "attention", label: "⚠ Precisam de atenção" },
  { value: "paid_any", label: "Pagos" },
  { value: "pending", label: "Aguardando pagamento" },
  { value: "manual", label: "Entrega manual" },
  { value: "dispatched", label: "Em andamento" },
  { value: "completed", label: "Concluídos" },
  { value: "dispatch_error", label: "Erros" },
  { value: "refunded", label: "Estornados" },
  { value: "canceled", label: "Cancelados" },
];

export interface Filters {
  q: string;
  status: string;
  product: string;
  kind: string;
  from: string;
  to: string;
}

const EMPTY: Filters = { q: "", status: "", product: "", kind: "", from: "", to: "" };
const toQuery = (f: Filters) =>
  new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

export default function Orders({ initial }: { initial?: Partial<Filters> }) {
  const [filters, setFilters] = useState<Filters>({ ...EMPTY, ...initial });
  const [draft, setDraft] = useState(initial?.q ?? "");
  const [data, setData] = useState<{ orders: Order[]; total: number; revenue: number } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api(`/api/admin/orders?${toQuery(filters)}`));
      setSelected([]);
    } catch (e) {
      setMessage({ text: (e as Error).message, tone: "warn" });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const orders = data?.orders ?? [];
  const allSelected = orders.length > 0 && orders.every((o) => selected.includes(o.id));
  const toggle = (id: string) => setSelected((l) => (l.includes(id) ? l.filter((v) => v !== id) : [...l, id]));
  const deletable = orders.filter((o) => selected.includes(o.id) && !o.paid_at && ["pending", "canceled"].includes(o.status));

  async function removeUnpaid() {
    if (!window.confirm(`Apagar ${deletable.length} pedido(s) não pago(s)? Isso não pode ser desfeito.`)) return;
    try {
      const r = await api<{ deleted: number }>("/api/admin/orders", {
        method: "DELETE",
        body: JSON.stringify({ orderIds: deletable.map((o) => o.id) }),
      });
      setMessage({ text: `${r.deleted} pedido(s) apagado(s).`, tone: "ok" });
      load();
    } catch (e) {
      setMessage({ text: (e as Error).message, tone: "warn" });
    }
  }

  return (
    <div>
      <Notice message={message} onClose={() => setMessage(null)} />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              set({ q: draft });
            }}
            className="flex w-full gap-2 lg:max-w-md"
          >
            <input
              className="field-input !min-h-10 !py-2 !text-sm"
              placeholder="Email, @perfil, ID do pedido ou código da venda"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn-primary !min-h-10 shrink-0 !px-4 !py-2 !text-sm">
              Buscar
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            <select className="field-input !min-h-10 !w-auto !py-2 !text-xs" value={filters.product} onChange={(e) => set({ product: e.target.value })} aria-label="Produto">
              <option value="">Todos os produtos</option>
              {Object.entries(PRODUCT_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <select className="field-input !min-h-10 !w-auto !py-2 !text-xs" value={filters.kind} onChange={(e) => set({ kind: e.target.value })} aria-label="Tipo">
              <option value="">Principal + ofertas</option>
              <option value="main">Só pedido principal</option>
              <option value="offer">Só ofertas pós-compra</option>
            </select>
            <input type="date" className="field-input !min-h-10 !w-auto !py-2 !text-xs" value={filters.from} onChange={(e) => set({ from: e.target.value })} aria-label="De" />
            <input type="date" className="field-input !min-h-10 !w-auto !py-2 !text-xs" value={filters.to} onChange={(e) => set({ to: e.target.value })} aria-label="Até" />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button key={f.value} type="button" className={chip(filters.status === f.value)} onClick={() => set({ status: f.value })}>
              {f.label}
            </button>
          ))}
          {(toQuery(filters) || draft) && (
            <button
              type="button"
              className="px-2 text-xs font-semibold text-white/50 hover:text-white"
              onClick={() => {
                setDraft("");
                setFilters(EMPTY);
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
          <span>
            {loading ? "Carregando…" : `${data?.total ?? 0} pedido(s)`}
            {data && data.total > orders.length && ` (mostrando ${orders.length})`} · {usd(data?.revenue)} pagos nesse filtro
          </span>
          <div className="flex flex-wrap gap-2">
            <a className={smallBtn} href={`/api/admin/export?${toQuery(filters)}`}>
              ⬇ Exportar CSV
            </a>
            <button type="button" className={smallBtn} onClick={load} disabled={loading}>
              ↻ Atualizar
            </button>
            {deletable.length > 0 && (
              <button type="button" className={smallBtn} onClick={removeUnpaid}>
                🗑 Apagar não pagos ({deletable.length})
              </button>
            )}
            <button type="button" className={accentBtn} disabled={!selected.length} onClick={() => setComposing(true)}>
              ✉ Enviar email ({selected.length})
            </button>
          </div>
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold tracking-wider text-white/60 uppercase">
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    aria-label="Selecionar todos"
                    className="h-4 w-4 accent-pink-500"
                    checked={allSelected}
                    onChange={() => setSelected(allSelected ? [] : orders.map((o) => o.id))}
                  />
                </th>
                <th className="px-3 py-3">Data</th>
                <th className="px-3 py-3">Perfil</th>
                <th className="hidden px-3 py-3 md:table-cell">Email</th>
                <th className="px-3 py-3">Item</th>
                <th className="px-3 py-3 text-right">Valor</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {orders.map((o) => (
                <tr key={o.id} className="cursor-pointer transition-colors hover:bg-white/[0.035]" onClick={() => setOpenId(o.id)}>
                  <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-pink-500"
                      aria-label={`Selecionar ${o.email}`}
                      checked={selected.includes(o.id)}
                      onChange={() => toggle(o.id)}
                    />
                  </td>
                  <td className="tabular px-3 py-3 text-xs whitespace-nowrap text-white/55">{dateTime(o.paid_at ?? o.created_at)}</td>
                  <td className="px-3 py-3 font-bold whitespace-nowrap">@{o.instagram_username}</td>
                  <td className="hidden max-w-56 truncate px-3 py-3 text-white/65 md:table-cell" title={o.email}>
                    {o.email}
                  </td>
                  <td className="px-3 py-3 text-xs whitespace-nowrap text-white/80">
                    {describeOrder(o)}
                    {o.kind === "offer" && <span className="ml-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/60">{o.plan_slug}</span>}
                  </td>
                  <td className="tabular px-3 py-3 text-right font-bold">{usd(o.amount)}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={o.status} />
                    {o.notes && <span className="ml-1.5 text-xs" title={o.notes}>📝</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!orders.length && !loading && <Empty>Nenhum pedido encontrado.</Empty>}
      </Card>

      {openId && (
        <OrderDrawer
          id={openId}
          onClose={() => setOpenId(null)}
          onOpen={setOpenId}
          onChanged={(text) => {
            setMessage({ text, tone: "ok" });
            load();
          }}
        />
      )}
      {composing && <EmailComposeModal orderIds={selected} onClose={() => setComposing(false)} />}
    </div>
  );
}

interface Detail {
  order: Order;
  family: Order[];
  history: Order[];
  events: Array<Record<string, string | number | null>>;
  smm:
    | {
        status: string;
        startCount: number | null;
        remains: number | null;
        charge: number | null;
        currency: string | null;
        parts?: Array<{ id: string; status: string; remains: number | null; error?: string }>;
      }
    | { error: string }
    | null;
}

function OrderDrawer({
  id,
  onClose,
  onOpen,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onOpen: (id: string) => void;
  onChanged: (text: string) => void;
}) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState("");
  const [username, setUsername] = useState("");
  const [providerId, setProviderId] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const d = await api<Detail>(`/api/admin/order?id=${encodeURIComponent(id)}`);
      setDetail(d);
      setNotes(d.order.notes ?? "");
      setUsername(d.order.instagram_username);
      setProviderId(d.order.provider_order_id ?? "");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id]);

  useEffect(() => {
    setDetail(null);
    load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function patch(body: Record<string, unknown>, done: string) {
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/orders", { method: "PATCH", body: JSON.stringify({ orderId: id, ...body }) });
      await load();
      onChanged(done);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function dispatch() {
    const o = detail!.order;
    const warning =
      o.status === "dispatch_error"
        ? "Confira no painel da Machine SMM se o pedido NÃO foi criado antes de reenviar. Reenviar mesmo assim?"
        : `Enviar ${o.followers} seguidores para @${o.instagram_username} pela Machine SMM?`;
    if (!window.confirm(warning)) return;
    setBusy(true);
    try {
      const r = await api<{ ok: boolean; error?: string }>("/api/admin/orders", { method: "POST", body: JSON.stringify({ orderId: id }) });
      if (!r.ok) throw new Error(r.error);
      await load();
      onChanged(`Pedido de @${o.instagram_username} enviado para a Machine SMM.`);
    } catch (e) {
      setError(`Falhou: ${(e as Error).message}`);
      load();
    } finally {
      setBusy(false);
    }
  }

  async function smmAction(action: "refill" | "cancel") {
    const o = detail!.order;
    const text =
      action === "refill"
        ? "Pedir reposição (refill) na Machine SMM? Só funciona em serviços com garantia (R30, R365...) e depois do pedido concluído."
        : "Pedir cancelamento na Machine SMM? O que não foi entregue volta como saldo. O status aqui muda na próxima sincronização.";
    if (!window.confirm(text)) return;
    setBusy(true);
    setError("");
    try {
      const r = await api<{ ok: boolean; results: Array<{ order: string; error?: string }> }>("/api/admin/smm", {
        method: "POST",
        body: JSON.stringify({ action, orderId: o.id }),
      });
      await load();
      const fails = r.results.filter((x) => x.error);
      if (fails.length) setError(fails.map((x) => `#${x.order}: ${x.error}`).join(" · "));
      if (r.ok) onChanged(action === "refill" ? "Reposição pedida na Machine SMM (anotada no pedido)." : "Cancelamento pedido na Machine SMM.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (status: OrderStatus, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    patch({ status }, `Status alterado para "${STATUS_META[status].label}".`);
  };

  const o = detail?.order;
  const canDispatch = o && o.product === "followers" && (o.status === "paid" || o.status === "dispatch_error");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="h-full w-full max-w-xl overflow-y-auto border-l border-white/10 bg-[#0d0a15] p-5 shadow-2xl sm:p-6" role="dialog" aria-modal="true" aria-label="Detalhes do pedido">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-pink-400 uppercase">Pedido</p>
            <p className="font-mono text-xs break-all text-white/50">{id}</p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer text-2xl leading-none text-white/50 hover:text-white" aria-label="Fechar">
            ×
          </button>
        </div>

        {error && <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}
        {!o && !error && <Empty>Carregando…</Empty>}

        {o && (
          <div className="mt-4 space-y-5">
            <Card className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <a
                    href={`https://www.instagram.com/${o.instagram_username}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-lg font-extrabold hover:text-pink-300"
                  >
                    @{o.instagram_username} ↗
                  </a>
                  <p className="truncate text-sm text-white/60">{o.email}</p>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <Field label="Item">{describeOrder(o)}</Field>
                <Field label="Valor">{usd(o.amount)}</Field>
                <Field label="Plano / oferta">{o.plan_slug}</Field>
                <Field label="Tipo">{o.kind === "main" ? "Pedido principal" : "Oferta pós-compra"}</Field>
                <Field label="Criado">{dateTime(o.created_at)}</Field>
                <Field label="Pago">{dateTime(o.paid_at)}</Field>
                <Field label="Venda PerfectPay">{o.sale_id ?? "—"}</Field>
                <Field label="Pedido Machine SMM">{o.provider_order_id ?? "—"}</Field>
              </dl>
              {o.error && <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{o.error}</p>}
            </Card>

            {detail.smm && (
              <Card className="p-4">
                <p className="text-[11px] font-bold tracking-wider text-white/45 uppercase">Andamento na Machine SMM</p>
                {"error" in detail.smm ? (
                  <p className="mt-1 text-xs text-red-300">{detail.smm.error}</p>
                ) : (
                  <dl className="mt-2 grid grid-cols-3 gap-3 text-xs">
                    <Field label="Status">{detail.smm.status || "—"}</Field>
                    <Field label="Início">{detail.smm.startCount ?? "—"}</Field>
                    <Field label="Faltam">{detail.smm.remains ?? "—"}</Field>
                  </dl>
                )}
                {"parts" in detail.smm && detail.smm.parts && detail.smm.parts.length > 1 && (
                  <ul className="mt-3 space-y-1 text-[11px] text-white/60">
                    {detail.smm.parts.map((p) => (
                      <li key={p.id} className="flex justify-between gap-2">
                        <span className="font-mono">#{p.id}</span>
                        <span>{p.error ?? `${p.status} · faltam ${p.remains ?? "?"}`}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}

            <div>
              <p className="mb-2 text-[11px] font-bold tracking-wider text-white/45 uppercase">Ações</p>
              <div className="flex flex-wrap gap-2">
                {canDispatch && (
                  <button type="button" className={accentBtn} disabled={busy} onClick={dispatch}>
                    {o.status === "dispatch_error" ? "↻ Reenviar à Machine SMM" : "🚀 Enviar à Machine SMM"}
                  </button>
                )}
                {o.provider_order_id && (o.status === "completed" || o.status === "dispatched" || o.status === "dispatch_error") && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => smmAction("refill")}>
                    ♻ Pedir reposição (refill)
                  </button>
                )}
                {o.provider_order_id && o.status === "dispatched" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => smmAction("cancel")}>
                    ⏹ Cancelar na Machine SMM
                  </button>
                )}
                {o.status !== "completed" && o.status !== "dispatched" && o.status !== "pending" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => setStatus("completed", "Marcar como entregue? Use quando você entregou manualmente.")}>
                    ✓ Marcar entregue
                  </button>
                )}
                {o.status === "pending" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => setStatus(o.product === "followers" ? "paid" : "manual", "Marcar como pago manualmente? Confira o pagamento na PerfectPay antes.")}>
                    $ Marcar pago
                  </button>
                )}
                {o.status !== "manual" && o.status !== "pending" && o.status !== "dispatched" && o.status !== "completed" && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => setStatus("manual")}>
                    ✋ Mover p/ entrega manual
                  </button>
                )}
                {o.status !== "refunded" && o.paid_at && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => setStatus("refunded", "Marcar como estornado? (o estorno em si é feito na PerfectPay)")}>
                    ↩ Marcar estornado
                  </button>
                )}
                {o.status !== "canceled" && !o.paid_at && (
                  <button type="button" className={smallBtn} disabled={busy} onClick={() => setStatus("canceled")}>
                    ✕ Cancelar
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-white/70">
                @ do Instagram
                <div className="mt-1 flex gap-2">
                  <input className="field-input !min-h-9 !py-1.5 !text-sm" value={username} onChange={(e) => setUsername(e.target.value)} />
                  <button type="button" className={smallBtn} disabled={busy || username === o.instagram_username} onClick={() => patch({ instagramUsername: username }, "@ atualizado.")}>
                    Salvar
                  </button>
                </div>
              </label>
              <label className="block text-xs font-semibold text-white/70">
                ID na Machine SMM
                <div className="mt-1 flex gap-2">
                  <input className="field-input !min-h-9 !py-1.5 !text-sm" value={providerId} onChange={(e) => setProviderId(e.target.value)} placeholder="ex.: 123456" />
                  <button type="button" className={smallBtn} disabled={busy || providerId === (o.provider_order_id ?? "")} onClick={() => patch({ providerOrderId: providerId }, "ID da Machine SMM salvo.")}>
                    Salvar
                  </button>
                </div>
              </label>
            </div>

            <label className="block text-xs font-semibold text-white/70">
              Anotações internas
              <textarea className="field-input mt-1 !min-h-24 !text-sm" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: entregue manualmente no painel X em 02/12" />
              <button type="button" className={`${smallBtn} mt-2`} disabled={busy || notes === (o.notes ?? "")} onClick={() => patch({ notes }, "Anotação salva.")}>
                Salvar anotação
              </button>
            </label>

            <Related title={o.kind === "main" ? "Ofertas compradas depois" : "Pedido principal e outras ofertas"} orders={detail.family} onOpen={onOpen} />
            <Related title={`Outros pedidos de ${o.email}`} orders={detail.history} onOpen={onOpen} />

            <div>
              <p className="mb-2 text-[11px] font-bold tracking-wider text-white/45 uppercase">Webhooks deste pedido</p>
              {detail.events.length ? (
                <ul className="space-y-1 text-xs">
                  {detail.events.map((ev) => (
                    <li key={String(ev.id)} className="flex justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                      <span className="font-mono text-white/75">{ev.result}</span>
                      <span className="text-white/45">
                        status {ev.sale_status ?? "?"} · {dateTime(ev.received_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-white/40">Nenhum webhook registrado para este pedido.</p>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-white/40">{label}</dt>
      <dd className="truncate font-semibold text-white/90">{children}</dd>
    </div>
  );
}

function Related({ title, orders, onOpen }: { title: string; orders: Order[]; onOpen: (id: string) => void }) {
  if (!orders.length) return null;
  return (
    <div>
      <p className="mb-2 text-[11px] font-bold tracking-wider text-white/45 uppercase">{title}</p>
      <ul className="space-y-1.5">
        {orders.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onOpen(r.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2 text-left text-xs hover:bg-white/[0.07]"
            >
              <span className="truncate">
                {describeOrder(r)} · <span className="text-white/50">{dateTime(r.paid_at ?? r.created_at)}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <strong>{usd(r.amount)}</strong>
                <StatusBadge status={r.status} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
