"use client";

import { useEffect, useState } from "react";
import { api, Card, chip, Delta, Empty, Kpi, num, PRODUCT_META, SectionTitle, usd } from "./ui";
import type { ProductKind } from "@/lib/plans";

type Row = Record<string, number | string | null>;

interface Stats {
  days: number;
  kpi: Row;
  prev: Row;
  funnel: Row;
  today: Row;
  refunds: Row;
  attention: Row;
  emails: Row;
  series: Array<{ day: string; orders: number; revenue: number }>;
  byPlan: Row[];
  byProduct: Row[];
  byNiche: Row[];
  statuses: Row[];
  webhooks: Row[];
}

const RANGES = [7, 30, 90, 365];

export default function Overview({ onOpenQueue }: { onOpenQueue: (status: string) => void }) {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api<Stats>(`/api/admin/stats?days=${days}`).then(setStats, (e) => setError(String(e.message ?? e)));
  }, [days]);

  if (error) return <Empty>{error}</Empty>;
  if (!stats) return <Empty>Carregando métricas…</Empty>;

  const revenue = Number(stats.kpi.revenue);
  const orders = Number(stats.kpi.orders);
  const created = Number(stats.funnel.created);
  const paidMain = Number(stats.funnel.paid);
  const conversion = created ? (paidMain / created) * 100 : 0;
  const upsellRate = paidMain ? (Number(stats.funnel.with_upsell) / paidMain) * 100 : 0;
  const attention = Number(stats.attention.paid ?? 0) + Number(stats.attention.manual ?? 0) + Number(stats.attention.errors ?? 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {RANGES.map((d) => (
            <button key={d} type="button" className={chip(days === d)} onClick={() => setDays(d)}>
              {d === 365 ? "12 meses" : `${d} dias`}
            </button>
          ))}
        </div>
        <p className="text-xs text-white/45">Horário de Brasília · só vendas pagas e não estornadas</p>
      </div>

      {attention > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-500/30 bg-amber-500/[0.06] p-4">
          <p className="text-sm text-amber-200">
            <strong>{attention} pedido(s) precisam de atenção:</strong>{" "}
            {Number(stats.attention.paid) > 0 && <>{stats.attention.paid} pago(s) na fila · </>}
            {Number(stats.attention.manual) > 0 && <>{stats.attention.manual} de entrega manual · </>}
            {Number(stats.attention.errors) > 0 && <>{stats.attention.errors} com erro no envio</>}
          </p>
          <button type="button" className="btn-accent !min-h-9 !px-4 !py-1.5 !text-xs" onClick={() => onOpenQueue("attention")}>
            Ver fila
          </button>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Faturamento" value={usd(revenue)} hint={<Delta now={revenue} before={Number(stats.prev.revenue)} />} />
        <Kpi label="Vendas" value={num(orders)} hint={<Delta now={orders} before={Number(stats.prev.orders)} />} />
        <Kpi label="Ticket médio" value={usd(orders ? revenue / orders : 0)} hint={`${num(stats.kpi.customers)} clientes únicos`} />
        <Kpi label="Hoje" value={usd(stats.today.revenue)} hint={`${num(stats.today.orders)} venda(s)`} tone="text-emerald-400" />
        <Kpi
          label="Conversão do checkout"
          value={`${conversion.toFixed(1)}%`}
          hint={`${num(paidMain)} pagos de ${num(created)} pedidos iniciados`}
        />
        <Kpi
          label="Aceitação de upsell"
          value={`${upsellRate.toFixed(1)}%`}
          hint={`${usd(stats.funnel.upsell_revenue)} em ofertas pós-compra`}
        />
        <Kpi
          label="Estornos"
          value={num(stats.refunds.n)}
          hint={usd(stats.refunds.amount)}
          tone={Number(stats.refunds.n) ? "text-orange-400" : "text-white"}
        />
        <Kpi
          label="Emails enviados"
          value={num(stats.emails.sent)}
          hint={`${num(stats.emails.failed)} falharam · ${num(stats.emails.queued)} na fila`}
        />
      </div>

      <Card className="p-5">
        <SectionTitle title="Faturamento por dia" />
        <RevenueChart series={stats.series} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <SectionTitle title="Vendas por plano / oferta" />
          <Breakdown
            rows={stats.byPlan}
            label={(r) => `${PRODUCT_META[(r.product as ProductKind) ?? "followers"]?.icon ?? ""} ${r.key}`}
          />
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <SectionTitle title="Por produto" />
            <Breakdown rows={stats.byProduct} label={(r) => PRODUCT_META[r.key as ProductKind]?.label ?? String(r.key)} />
          </Card>
          <Card className="p-5">
            <SectionTitle title="Misto x nichado" />
            <Breakdown rows={stats.byNiche} label={(r) => (r.key === "nichado" ? "Nichado" : "Misto")} />
          </Card>
          <Card className="p-5">
            <SectionTitle title="Webhooks no período" />
            {stats.webhooks.length ? (
              <ul className="space-y-1.5 text-xs">
                {stats.webhooks.map((w) => (
                  <li key={String(w.key)} className="flex justify-between gap-2">
                    <span className="font-mono text-white/70">{w.key}</span>
                    <span className="tabular font-bold">{num(w.n)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-white/45">Nenhum webhook recebido.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Breakdown({ rows, label }: { rows: Row[]; label: (r: Row) => string }) {
  if (!rows.length) return <p className="text-xs text-white/45">Sem vendas no período.</p>;
  const max = Math.max(...rows.map((r) => Number(r.revenue)), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <li key={`${r.key}-${i}`}>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-semibold text-white/85">{label(r)}</span>
            <span className="tabular shrink-0 text-white/60">
              {num(r.orders)}× · <strong className="text-white">{usd(r.revenue)}</strong>
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-[#a855f7]" style={{ width: `${(Number(r.revenue) / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function RevenueChart({ series }: { series: Stats["series"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...series.map((s) => s.revenue), 1);
  const total = series.reduce((a, s) => a + s.revenue, 0);
  if (!total) return <p className="py-10 text-center text-xs text-white/45">Nenhuma venda no período.</p>;
  const active = hover != null ? series[hover] : null;
  const fmtDay = (d: string) => d.slice(8, 10) + "/" + d.slice(5, 7);

  return (
    <div>
      <p className="mb-3 h-5 text-xs text-white/60">
        {active ? (
          <>
            <strong className="text-white">{fmtDay(active.day)}</strong> · {usd(active.revenue)} · {active.orders} venda(s)
          </>
        ) : (
          <>Passe o mouse nas barras para ver o dia · pico {usd(max)}</>
        )}
      </p>
      <div className="flex h-44 items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
        {series.map((s, i) => (
          <div
            key={s.day}
            className="flex h-full flex-1 cursor-default items-end"
            onMouseEnter={() => setHover(i)}
            role="img"
            aria-label={`${fmtDay(s.day)}: ${usd(s.revenue)}`}
          >
            <div
              className={`w-full rounded-t-[3px] transition-colors ${hover === i ? "bg-[#f0abfc]" : "bg-[#a855f7]"}`}
              style={{ height: s.revenue ? `${Math.max((s.revenue / max) * 100, 2)}%` : "1px", opacity: s.revenue ? 1 : 0.25 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-white/40">
        <span>{fmtDay(series[0].day)}</span>
        <span>{fmtDay(series[Math.floor(series.length / 2)].day)}</span>
        <span>{fmtDay(series[series.length - 1].day)}</span>
      </div>
    </div>
  );
}
