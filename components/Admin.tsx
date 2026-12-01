"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Order } from "@/lib/db";
import BrandLogo from "./BrandLogo";
import EmailComposeModal from "./EmailComposeModal";

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

type StatusFilter = "all" | Order["status"];

const STATUS_META: Record<Order["status"], { label: string; classes: string }> = {
  pending: {
    label: "Pendente",
    classes: "border-[#e6e3dc] bg-[#f1efea] text-[#5c5852]",
  },
  paid: {
    label: "Pago",
    classes: "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]",
  },
  dispatching: {
    label: "Enviando",
    classes: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
  },
  dispatched: {
    label: "Entregue",
    classes: "border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]",
  },
  dispatch_error: {
    label: "Erro no envio",
    classes: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
  },
};

const FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Pendentes" },
  { value: "paid", label: "Pagos" },
  { value: "dispatched", label: "Entregues" },
  { value: "dispatch_error", label: "Erros" },
];

export default function Admin() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [composing, setComposing] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const load = useCallback(async (q = "") => {
    setLoadingOrders(true);
    try {
      const response = await fetch(`/api/admin/orders?q=${encodeURIComponent(q)}`);
      if (response.status === 401) return setAuthenticated(false);
      const data = (await response.json()) as { orders: Order[] };
      setOrders(data.orders);
      setActiveQuery(q);
      setSelected([]);
      setAuthenticated(true);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/session", json({ password }));
    if (!response.ok) {
      const data = (await response.json()) as { error: string };
      return setMessage({ text: data.error, tone: "warn" });
    }
    setMessage(null);
    setPassword("");
    load();
  }

  async function dispatch(order: Order) {
    const warning =
      order.status === "dispatch_error"
        ? "Confira na Machine SMM se o pedido NÃO foi criado. Reenviar mesmo assim?"
        : "Enviar este pedido para a Machine SMM?";
    if (!window.confirm(warning)) return;
    const response = await fetch("/api/admin/orders", json({ orderId: order.id }));
    const result = (await response.json()) as { ok?: boolean; error?: string };
    setMessage(
      result.ok
        ? { text: `Pedido de @${order.instagram_username} enviado para a Machine SMM.`, tone: "ok" }
        : { text: `Falhou: ${result.error}`, tone: "warn" },
    );
    load(activeQuery);
  }

  const visibleOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const metrics = useMemo(() => {
    let paidCount = 0;
    let attentionCount = 0;
    let paidRevenue = 0;
    const byStatus: Record<StatusFilter, number> = {
      all: orders.length,
      pending: 0,
      paid: 0,
      dispatching: 0,
      dispatched: 0,
      dispatch_error: 0,
    };

    for (const o of orders) {
      byStatus[o.status] += 1;
      if (o.status !== "pending") {
        paidCount += 1;
        paidRevenue += o.amount;
      }
      if (o.status === "dispatch_error" || o.status === "paid") {
        attentionCount += 1;
      }
    }
    return { paidCount, attentionCount, paidRevenue, byStatus };
  }, [orders]);

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f7f4] p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#5c5852]">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 animate-spin text-[#161513]">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          Carregando painel...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#f8f7f4] px-4 py-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-6 flex justify-center">
            <BrandLogo href="/" badge="Admin" />
          </div>
          <form onSubmit={login} className="surface-card space-y-5 p-6 sm:p-7">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#161513]">
                Acesso administrativo
              </h1>
              <p className="mt-1 text-sm text-[#5c5852]">
                Entre com a senha de administrador para gerenciar pedidos e emails.
              </p>
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-[#161513]">
                Senha
              </label>
              <input
                id="admin-password"
                className="field-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {message && (
              <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
                {message.text}
              </p>
            )}
            <button className="btn-primary w-full">Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  const toggle = (id: string) =>
    setSelected((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]));

  const visibleIds = visibleOrders.map((o) => o.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      setSelected((list) => list.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelected((list) => Array.from(new Set([...list, ...visibleIds])));
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#161513]">
      <header className="sticky top-0 z-30 border-b border-[#e6e3dc] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <BrandLogo href="/" badge="Admin" />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => load(activeQuery)}
              disabled={loadingOrders}
              className="btn-secondary !min-h-9 !px-3 !py-1.5 !text-xs"
            >
              {loadingOrders ? "Atualizando..." : "Atualizar"}
            </button>
            <button
              type="button"
              className="btn-secondary !min-h-9 !px-3 !py-1.5 !text-xs"
              onClick={async () => {
                await fetch("/api/admin/session", { method: "DELETE" });
                setAuthenticated(false);
              }}
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Metrics */}
        <section aria-label="Resumo" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="surface-card p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Pedidos listados</p>
            <p className="tabular mt-1.5 text-2xl font-extrabold text-[#161513]">{orders.length}</p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Confirmados</p>
            <p className="tabular mt-1.5 text-2xl font-extrabold text-[#047857]">{metrics.paidCount}</p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Atenção / fila</p>
            <p className={`tabular mt-1.5 text-2xl font-extrabold ${metrics.attentionCount > 0 ? "text-[#b91c1c]" : "text-[#161513]"}`}>
              {metrics.attentionCount}
            </p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Total pago</p>
            <p className="tabular mt-1.5 text-2xl font-extrabold text-[#161513]">
              ${metrics.paidRevenue.toFixed(2)}
            </p>
          </div>
        </section>

        {/* Controls */}
        <section className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                load(query);
              }}
              className="flex w-full gap-2 md:max-w-md"
            >
              <input
                className="field-input !min-h-10 !py-2 !text-sm"
                placeholder="Buscar por email ou @perfil..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn-primary !min-h-10 shrink-0 !px-4 !py-2 !text-sm">
                Buscar
              </button>
              {activeQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    load("");
                  }}
                  className="btn-secondary !min-h-10 shrink-0 !px-3 !py-2 !text-xs"
                >
                  Limpar
                </button>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-2">
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="btn-secondary !min-h-10 !px-3 !py-2 !text-xs"
                >
                  Limpar seleção
                </button>
              )}
              <button
                type="button"
                className="btn-accent !min-h-10 !px-4 !py-2 !text-sm"
                disabled={!selected.length}
                onClick={() => setComposing(true)}
              >
                Enviar email ({selected.length})
              </button>
            </div>
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => {
              const active = statusFilter === f.value;
              const count = metrics.byStatus[f.value];
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setStatusFilter(f.value)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#161513] bg-[#161513] text-white"
                      : "border-[#e6e3dc] bg-white text-[#5c5852] hover:border-[#c9c3b8] hover:text-[#161513]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className={`tabular rounded-full px-1.5 py-0.2 text-[11px] ${active ? "bg-white/20 text-white" : "bg-[#f1efea] text-[#5c5852]"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {message && (
          <p
            role="status"
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
              message.tone === "ok"
                ? "border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]"
                : "border-[#fde68a] bg-[#fffbeb] text-[#92400e]"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* Mobile Cards (< md) */}
        <div className="mt-5 space-y-3 md:hidden">
          {visibleOrders.length > 0 && (
            <div className="flex items-center justify-between px-1 text-xs text-[#5c5852]">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded accent-[#161513]"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisible}
                />
                Selecionar todos ({visibleOrders.length})
              </label>
            </div>
          )}

          {visibleOrders.map((order) => {
            const meta = STATUS_META[order.status];
            const canDispatch = order.status === "paid" || order.status === "dispatch_error";
            return (
              <div key={order.id} className="surface-card space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex min-w-0 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      className="h-4 w-4 shrink-0 rounded accent-[#161513]"
                      aria-label={`Selecionar ${order.email}`}
                      checked={selected.includes(order.id)}
                      onChange={() => toggle(order.id)}
                    />
                    <span className="truncate font-bold text-[#161513]">@{order.instagram_username}</span>
                  </label>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.classes}`}>
                    {meta.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-y border-[#f1efea] py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[#8a847c]">Email</p>
                    <p className="truncate font-medium text-[#161513]">{order.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#8a847c]">Valor</p>
                    <p className="tabular font-bold text-[#161513]">${order.amount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-[#8a847c]">Plano</p>
                    <p className="font-medium text-[#161513]">{order.plan_slug} · {order.niche}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#8a847c]">Data</p>
                    <p className="tabular text-[#5c5852]">{new Date(order.created_at).toLocaleString("pt-BR")}</p>
                  </div>
                </div>

                {order.error && (
                  <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]">
                    {order.error}
                  </p>
                )}

                {canDispatch && (
                  <button
                    type="button"
                    onClick={() => dispatch(order)}
                    className="btn-primary w-full !min-h-10 !py-2 !text-sm"
                  >
                    Entregar pedido
                  </button>
                )}
              </div>
            );
          })}

          {!visibleOrders.length && (
            <div className="surface-card p-8 text-center text-sm text-[#8a847c]">
              Nenhum pedido encontrado.
            </div>
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="surface-card mt-5 hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6e3dc] bg-[#f8f7f4] text-xs font-semibold tracking-wider text-[#5c5852] uppercase">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos visíveis"
                      className="h-4 w-4 rounded accent-[#161513]"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                    />
                  </th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Plano</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1efea]">
                {visibleOrders.map((order) => {
                  const meta = STATUS_META[order.status];
                  const canDispatch = order.status === "paid" || order.status === "dispatch_error";
                  return (
                    <tr key={order.id} className="transition-colors hover:bg-[#faf9f6]">
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded accent-[#161513]"
                          aria-label={`Selecionar ${order.email}`}
                          checked={selected.includes(order.id)}
                          onChange={() => toggle(order.id)}
                        />
                      </td>
                      <td className="tabular px-4 py-3.5 whitespace-nowrap text-xs text-[#5c5852]">
                        {new Date(order.created_at).toLocaleString("pt-BR")}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#161513]">
                        @{order.instagram_username}
                      </td>
                      <td className="max-w-56 truncate px-4 py-3.5 text-[#5c5852]" title={order.email}>
                        {order.email}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="rounded-md border border-[#e6e3dc] bg-[#f8f7f4] px-2 py-0.5 text-xs font-medium text-[#161513]">
                          {order.plan_slug} · {order.niche}
                        </span>
                      </td>
                      <td className="tabular px-4 py-3.5 text-right font-semibold text-[#161513]">
                        ${order.amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-3.5" title={order.error ?? ""}>
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}>
                          {meta.label}
                        </span>
                        {order.error && (
                          <span className="mt-1 block max-w-56 text-xs leading-snug text-[#b91c1c]">
                            {order.error}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {canDispatch && (
                          <button
                            type="button"
                            className="cursor-pointer rounded-lg border border-[#e6e3dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#161513] transition-colors hover:border-[#161513] hover:bg-[#161513] hover:text-white"
                            onClick={() => dispatch(order)}
                          >
                            Entregar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!visibleOrders.length && (
            <p className="p-8 text-center text-sm text-[#8a847c]">Nenhum pedido encontrado.</p>
          )}
        </div>

        {composing && <EmailComposeModal orderIds={selected} onClose={() => setComposing(false)} />}
      </main>
    </div>
  );
}
