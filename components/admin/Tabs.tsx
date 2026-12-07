"use client";

import { Fragment, useEffect, useState } from "react";
import { PLAN_REGISTRY } from "@/lib/plans";
import { accentBtn, api, Card, chip, dateTime, Empty, Kpi, Notice, num, SectionTitle, smallBtn, usd } from "./ui";

type Row = Record<string, string | number | null>;

/* ───────────── Clientes ───────────── */

export function Customers({ onSearchOrders }: { onSearchOrders: (q: string) => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setRows(null);
    api<{ customers: Row[] }>(`/api/admin/customers?q=${encodeURIComponent(active)}`).then(
      (d) => setRows(d.customers),
      (e) => setError(e.message),
    );
  }, [active]);

  const paying = rows?.filter((r) => Number(r.paid_orders) > 0) ?? [];
  const repeat = paying.filter((r) => Number(r.paid_orders) > 1).length;
  const ltv = paying.length ? paying.reduce((a, r) => a + Number(r.spent), 0) / paying.length : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Clientes listados" value={num(rows?.length)} />
        <Kpi label="Compraram" value={num(paying.length)} />
        <Kpi label="Compraram 2+ vezes" value={num(repeat)} hint={paying.length ? `${((repeat / paying.length) * 100).toFixed(0)}% dos compradores` : undefined} />
        <Kpi label="Gasto médio por cliente" value={usd(ltv)} />
      </div>
      <form
        className="flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setActive(q);
        }}
      >
        <input className="field-input !min-h-10 !py-2 !text-sm" placeholder="Email ou @perfil" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary !min-h-10 shrink-0 !px-4 !py-2 !text-sm">Buscar</button>
      </form>
      {error && <Empty>{error}</Empty>}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold tracking-wider text-white/60 uppercase">
                <th className="px-3 py-3">Cliente</th>
                <th className="px-3 py-3">Perfis</th>
                <th className="px-3 py-3 text-right">Pedidos</th>
                <th className="px-3 py-3 text-right">Gasto</th>
                <th className="px-3 py-3">Última atividade</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {rows?.map((r) => (
                <tr key={String(r.email)} className="hover:bg-white/[0.03]">
                  <td className="max-w-64 truncate px-3 py-3 font-semibold">
                    {r.email}
                    {Number(r.unsubscribed) > 0 && <span className="ml-2 rounded bg-white/10 px-1.5 text-[10px] text-white/50">descadastrado</span>}
                    {Number(r.refunds) > 0 && <span className="ml-2 rounded bg-orange-500/20 px-1.5 text-[10px] text-orange-300">{r.refunds} estorno(s)</span>}
                  </td>
                  <td className="max-w-48 truncate px-3 py-3 text-xs text-white/65">
                    {String(r.usernames ?? "")
                      .split(",")
                      .map((u) => `@${u}`)
                      .join(", ")}
                  </td>
                  <td className="tabular px-3 py-3 text-right text-xs">
                    <strong>{r.paid_orders}</strong>
                    <span className="text-white/45"> / {r.orders}</span>
                  </td>
                  <td className="tabular px-3 py-3 text-right font-bold">{usd(r.spent)}</td>
                  <td className="tabular px-3 py-3 text-xs text-white/55">{dateTime(r.last_seen)}</td>
                  <td className="px-3 py-3 text-right">
                    <button type="button" className={smallBtn} onClick={() => onSearchOrders(String(r.email))}>
                      Ver pedidos
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows && !rows.length && <Empty>Nenhum cliente encontrado.</Empty>}
        {!rows && !error && <Empty>Carregando…</Empty>}
      </Card>
    </div>
  );
}

/* ───────────── Webhooks ───────────── */

const RESULT_HINT: Record<string, string> = {
  marked_paid: "pago e enviado para entrega automática",
  manual_queue: "pago, foi para a fila de entrega manual",
  duplicate: "repetido, ignorado",
  ignored_status: "status que não é aprovação (pendente, recusado…)",
  unknown_plan: "plan.code não cadastrado ou sem email",
  no_matching_order: "pago, mas sem pedido no site para ligar",
  refunded: "estorno/chargeback aplicado ao pedido",
  refund_without_order: "estorno de venda que não está no banco",
};

export function Webhooks({ onOpenOrderSearch }: { onOpenOrderSearch: (q: string) => void }) {
  const [filter, setFilter] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    setRows(null);
    api<{ events: Row[] }>(`/api/admin/webhooks?result=${filter}`).then((d) => setRows(d.events), () => setRows([]));
  }, [filter]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-white/55">
        Cada notificação que a PerfectPay manda para o site fica registrada aqui (o token nunca é salvo). Use para conferir vendas que
        não apareceram como pedido.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {["", ...Object.keys(RESULT_HINT)].map((k) => (
          <button key={k} type="button" className={chip(filter === k)} onClick={() => setFilter(k)}>
            {k || "Todos"}
          </button>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold tracking-wider text-white/60 uppercase">
                <th className="px-3 py-3">Recebido</th>
                <th className="px-3 py-3">Resultado</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Plano</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {rows?.map((r) => (
                <Fragment key={String(r.id)}>
                  <tr className="cursor-pointer hover:bg-white/[0.03]" onClick={() => setOpen(open === r.id ? null : Number(r.id))}>
                    <td className="tabular px-3 py-2.5 text-xs whitespace-nowrap text-white/55">{dateTime(r.received_at)}</td>
                    <td className="px-3 py-2.5 text-xs" title={RESULT_HINT[String(r.result)]}>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono ${
                          ["unknown_plan", "no_matching_order", "refund_without_order"].includes(String(r.result))
                            ? "bg-red-500/15 text-red-300"
                            : ["marked_paid", "manual_queue"].includes(String(r.result))
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-white/10 text-white/70"
                        }`}
                      >
                        {r.result}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-white/65">{r.sale_status ?? "—"}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-white/65">{r.plan_code || "—"}</td>
                    <td className="max-w-52 truncate px-3 py-2.5 text-xs">
                      {r.email ? (
                        <button type="button" className="cursor-pointer hover:text-pink-300" onClick={(e) => (e.stopPropagation(), onOpenOrderSearch(String(r.email)))}>
                          {r.email}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="tabular px-3 py-2.5 text-right text-xs font-bold">{r.amount != null ? usd(r.amount) : "—"}</td>
                  </tr>
                  {open === r.id && (
                    <tr>
                      <td colSpan={6} className="bg-black/30 px-3 py-3">
                        <p className="mb-1 text-[11px] text-white/50">
                          {RESULT_HINT[String(r.result)]} · venda {r.sale_id ?? "—"}
                        </p>
                        <pre className="max-h-72 overflow-auto rounded-lg bg-black/40 p-3 text-[11px] leading-relaxed whitespace-pre-wrap text-white/70">
                          {(() => {
                            try {
                              return JSON.stringify(JSON.parse(String(r.payload)), null, 2);
                            } catch {
                              return String(r.payload ?? "");
                            }
                          })()}
                        </pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {rows && !rows.length && <Empty>Nenhum webhook registrado ainda.</Empty>}
        {!rows && <Empty>Carregando…</Empty>}
      </Card>
    </div>
  );
}

/* ───────────── Produtos, Emails e Sistema (mesma consulta) ───────────── */

interface SystemData {
  integrations: Array<{ name: string; ok: boolean }>;
  siteUrl: string | null;
  webhookUrl: string;
  balance: { balance: number; currency: string } | { error: string } | null;
  lastWebhook: Row | null;
  tables: Array<{ name: string; rows: number }>;
  batches: Row[];
  catalog: Array<{
    group: string;
    slug: string;
    product: string;
    quantity: number;
    price: number;
    link: string;
    planCode: string;
    ready: boolean;
    auto: boolean;
  }>;
}

function useSystem() {
  const [data, setData] = useState<SystemData | null>(null);
  const [error, setError] = useState("");
  const load = () => {
    setError("");
    api<SystemData>("/api/admin/system").then(setData, (e) => setError(e.message));
  };
  useEffect(load, []);
  return { data, error, load };
}

export function Products() {
  const { data, error } = useSystem();
  const [copied, setCopied] = useState("");
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <Empty>Carregando…</Empty>;
  const groups = [...new Set(data.catalog.map((c) => c.group))];
  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(""), 1500);
  };

  return (
    <div className="space-y-6">
      <p className="text-xs text-white/55">
        Preços e links vêm de <code className="text-white/80">lib/plans.ts</code>. “Automática” = enviado sozinho à Machine SMM; “manual”
        = cai na fila de entrega manual.
      </p>
      {groups.map((g) => (
        <Card key={g} className="overflow-hidden">
          <div className="border-b border-white/10 px-4 py-3 text-sm font-extrabold">{g}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-white/[0.07]">
                {data.catalog
                  .filter((c) => c.group === g)
                  .map((c) => (
                    <tr key={`${c.slug}-${c.planCode}`} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-2.5 font-mono text-xs text-white/70">{c.slug}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {c.product}
                        {c.quantity > 0 && <span className="text-white/55"> · {num(c.quantity)}</span>}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right font-bold">{usd(c.price)}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {c.ready ? <span className="text-emerald-400">● link ok</span> : <span className="text-amber-300">● sem link</span>}
                        <span className="ml-2 text-white/45">{c.auto ? "automática" : "manual"}</span>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <span className="mr-2 font-mono text-[11px] text-white/45">{c.planCode}</span>
                        <button type="button" className={smallBtn} onClick={() => copy(c.link)} disabled={!c.ready}>
                          {copied === c.link ? "Copiado ✓" : "Copiar link"}
                        </button>
                        {c.ready && (
                          <a className={`${smallBtn} ml-1.5`} href={c.link} target="_blank" rel="noreferrer">
                            Abrir ↗
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function Emails({ onCompose }: { onCompose: () => void }) {
  const { data, error, load } = useSystem();
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <Empty>Carregando…</Empty>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/55">
          Para enviar, selecione pedidos na aba <strong>Pedidos</strong> e clique em “Enviar email”. Os envios saem pela Resend, em
          lotes, e respeitam quem se descadastrou.
        </p>
        <div className="flex gap-2">
          <button type="button" className={smallBtn} onClick={load}>
            ↻ Atualizar
          </button>
          <button type="button" className={accentBtn} onClick={onCompose}>
            ✉ Ir para pedidos
          </button>
        </div>
      </div>
      <Card className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold tracking-wider text-white/60 uppercase">
              <th className="px-3 py-3">Data</th>
              <th className="px-3 py-3">Assunto</th>
              <th className="px-3 py-3 text-right">Total</th>
              <th className="px-3 py-3 text-right">Enviados</th>
              <th className="px-3 py-3 text-right">Falhas</th>
              <th className="px-3 py-3 text-right">Na fila</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.07]">
            {data.batches.map((b) => (
              <tr key={String(b.batch_id)}>
                <td className="tabular px-3 py-2.5 text-xs text-white/55">{dateTime(b.created_at)}</td>
                <td className="max-w-72 truncate px-3 py-2.5 font-semibold">{b.subject}</td>
                <td className="tabular px-3 py-2.5 text-right">{b.total}</td>
                <td className="tabular px-3 py-2.5 text-right text-emerald-400">{b.sent}</td>
                <td className="tabular px-3 py-2.5 text-right text-red-400">{b.failed}</td>
                <td className="tabular px-3 py-2.5 text-right text-white/60">{b.queued}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data.batches.length && <Empty>Nenhum envio em massa ainda.</Empty>}
      </Card>
    </div>
  );
}

export function System() {
  const { data, error, load } = useSystem();
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <Empty>Carregando…</Empty>;
  const missing = data.integrations.filter((i) => !i.ok).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi
          label="Saldo Machine SMM"
          value={data.balance && "balance" in data.balance ? `${data.balance.balance.toFixed(2)} ${data.balance.currency}` : "—"}
          hint={data.balance && "error" in data.balance ? data.balance.error : !data.balance ? "API não configurada" : undefined}
        />
        <Kpi label="Último webhook" value={data.lastWebhook ? dateTime(data.lastWebhook.received_at) : "nunca"} hint={data.lastWebhook ? String(data.lastWebhook.result) : undefined} />
        <Kpi label="Integrações" value={missing ? `${missing} pendente(s)` : "Tudo ok"} tone={missing ? "text-amber-300" : "text-emerald-400"} />
      </div>

      <SmmPanel onChanged={load} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Integrações">
            <button type="button" className={smallBtn} onClick={load}>
              ↻ Verificar
            </button>
          </SectionTitle>
          <ul className="space-y-2 text-sm">
            {data.integrations.map((i) => (
              <li key={i.name} className="flex items-center justify-between gap-3">
                <span className="text-white/80">{i.name}</span>
                {i.ok ? <span className="text-xs font-bold text-emerald-400">✓ configurado</span> : <span className="text-xs font-bold text-amber-300">✕ falta</span>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] text-white/40">
            Para configurar: <code>npx cf workers secrets update NOME --worker instaflashx</code>. Os valores nunca aparecem aqui.
          </p>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <SectionTitle title="Endereços" />
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-white/45">URL do webhook (cadastre na PerfectPay)</dt>
                <dd className="mt-0.5 font-mono break-all text-white/85">{data.webhookUrl}</dd>
              </div>
              <div>
                <dt className="text-white/45">URL do site (links dos emails)</dt>
                <dd className="mt-0.5 font-mono break-all text-white/85">{data.siteUrl ?? "—"}</dd>
              </div>
            </dl>
          </Card>
          <Card className="p-5">
            <SectionTitle title="Banco D1 (instaflash-db)" />
            <ul className="space-y-1.5 text-xs">
              {data.tables.map((t) => (
                <li key={t.name} className="flex justify-between">
                  <span className="font-mono text-white/70">{t.name}</span>
                  <span className="tabular font-bold">{num(t.rows)} linhas</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Machine SMM ───────────── */

interface SmmServiceRow {
  service: number;
  name: string;
  category: string;
  rate: number;
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
}
interface SmmData {
  services: SmmServiceRow[] | { error: string };
  balance: { balance: number; currency: string } | { error: string };
  selected: { aleatorio: string | null; nichado: string | null };
  counts: { running: number | null; completed: number | null; errors: number | null; last_sync: number | null } | null;
}

const NICHES = [
  { id: "aleatorio", label: "Pedidos mistos" },
  { id: "nichado", label: "Pedidos nichados" },
] as const;

function SmmPanel({ onChanged }: { onChanged: () => void }) {
  const [data, setData] = useState<SmmData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [usdBrl, setUsdBrl] = useState(5.4);

  const load = (refresh = false) => {
    setError("");
    api<SmmData>(`/api/admin/smm${refresh ? "?refresh=1" : ""}`).then(setData, (e) => setError(e.message));
  };
  useEffect(() => load(), []);

  const post = async (body: Record<string, unknown>, ok: (d: Record<string, unknown>) => string) => {
    setBusy(true);
    setMessage(null);
    try {
      const d = await api<Record<string, unknown>>("/api/admin/smm", { method: "POST", body: JSON.stringify(body) });
      setMessage({ text: ok(d), tone: "ok" });
      load();
      onChanged();
    } catch (e) {
      setMessage({ text: (e as Error).message, tone: "warn" });
    } finally {
      setBusy(false);
    }
  };

  if (error) return <Card className="p-5"><Empty>Machine SMM: {error}</Empty></Card>;
  if (!data) return <Card className="p-5"><Empty>Carregando Machine SMM…</Empty></Card>;
  const services = Array.isArray(data.services) ? data.services : [];
  const currency = "balance" in data.balance ? data.balance.currency : "";

  return (
    <Card className="p-5">
      <SectionTitle title="Machine SMM: entrega automática dos seguidores">
        <div className="flex gap-2">
          <button type="button" className={smallBtn} disabled={busy} onClick={() => load(true)}>
            ↻ Atualizar serviços
          </button>
          <button
            type="button"
            className={accentBtn}
            disabled={busy}
            onClick={() =>
              post({ action: "sync" }, (d) => `Sincronizado: ${d.checked} pedido(s), ${d.completed} concluído(s), ${d.problems} com problema.`)
            }
          >
            Sincronizar andamento
          </button>
        </div>
      </SectionTitle>
      <Notice message={message} onClose={() => setMessage(null)} />
      {"error" in data.services && <p className="mb-3 text-sm text-amber-300">Não foi possível listar os serviços: {data.services.error}</p>}

      <div className="mb-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <p>
          <span className="block text-white/45">Em andamento</span>
          <span className="tabular text-lg font-extrabold">{num(data.counts?.running)}</span>
        </p>
        <p>
          <span className="block text-white/45">Concluídos</span>
          <span className="tabular text-lg font-extrabold text-emerald-400">{num(data.counts?.completed)}</span>
        </p>
        <p>
          <span className="block text-white/45">Com erro</span>
          <span className="tabular text-lg font-extrabold text-red-300">{num(data.counts?.errors)}</span>
        </p>
        <p>
          <span className="block text-white/45">Última sincronização</span>
          <span className="text-sm font-bold">{data.counts?.last_sync ? dateTime(data.counts.last_sync) : "—"}</span>
          <span className="block text-[10px] text-white/40">automática a cada 5 min</span>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {NICHES.map((n) => {
          const current = services.find((s) => String(s.service) === data.selected[n.id]);
          return (
            <div key={n.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <label htmlFor={`svc-${n.id}`} className="mb-1.5 block text-xs font-bold text-white">
                Serviço para {n.label.toLowerCase()}
              </label>
              <select
                id={`svc-${n.id}`}
                className="field-input !py-2 text-xs"
                disabled={busy || !services.length}
                value={data.selected[n.id] ?? ""}
                onChange={(e) =>
                  e.target.value &&
                  post({ action: "set-service", niche: n.id, serviceId: e.target.value }, () => `${n.label}: serviço #${e.target.value} salvo.`)
                }
              >
                <option value="">— escolha um serviço —</option>
                {data.selected[n.id] && !current && <option value={data.selected[n.id]!}>#{data.selected[n.id]} (não encontrado)</option>}
                {services.map((s) => (
                  <option key={s.service} value={s.service}>
                    #{s.service} · {s.rate.toFixed(2)}/1k · {num(s.min)}–{num(s.max)} · {s.name.slice(0, 70)}
                  </option>
                ))}
              </select>
              {current ? (
                <p className="mt-2 text-[11px] text-white/55">
                  {current.category} · {current.rate.toFixed(2)} {currency} por 1.000 · mín {num(current.min)} · máx {num(current.max)}
                  {/R\d+|AR\d+/.test(current.name) ? " · com garantia de reposição" : " · sem garantia de reposição"}
                  {current.cancel ? " · aceita cancelar" : ""}
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-amber-300">Sem serviço: pedidos pagos ficam com erro até você escolher um.</p>
              )}
            </div>
          );
        })}
      </div>

      {services.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-xs font-bold text-white/70">Custo x preço de cada plano</summary>
          <div className="mt-2 mb-2 flex items-center gap-2 text-xs text-white/60">
            <label htmlFor="usd-brl">Dólar (R$)</label>
            <input
              id="usd-brl"
              type="number"
              step="0.01"
              value={usdBrl}
              onChange={(e) => setUsdBrl(Number(e.target.value) || 0)}
              className="field-input !w-24 !py-1 text-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-white/45">
                <tr className="text-left">
                  <th className="py-1.5 pr-3">Plano</th>
                  <th className="pr-3">Preço</th>
                  {NICHES.map((n) => (
                    <th key={n.id} className="pr-3">Custo {n.id === "nichado" ? "nichado" : "misto"}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PLAN_REGISTRY.map((p) => (
                  <tr key={p.slug} className="border-t border-white/5">
                    <td className="py-1.5 pr-3 font-bold">{num(p.followers)}</td>
                    <td className="tabular pr-3">{usd(p.price)} <span className="text-white/40">≈ R$ {(p.price * usdBrl).toFixed(2)}</span></td>
                    {NICHES.map((n) => {
                      const svc = services.find((s) => String(s.service) === data.selected[n.id]);
                      if (!svc) return <td key={n.id} className="pr-3 text-white/40">—</td>;
                      const cost = (p.followers / 1000) * svc.rate;
                      const margin = p.price * usdBrl - cost;
                      return (
                        <td key={n.id} className="tabular pr-3">
                          {cost.toFixed(2)} {currency}{" "}
                          <span className={margin > 0 ? "text-emerald-400" : "text-red-300"}>
                            ({margin >= 0 ? "+" : ""}
                            {margin.toFixed(2)})
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] text-white/40">Margem bruta, sem taxas da PerfectPay. Preço do serviço na moeda da sua conta Machine SMM.</p>
        </details>
      )}
    </Card>
  );
}
