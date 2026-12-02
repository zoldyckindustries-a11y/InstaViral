"use client";

import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";
import Orders, { type Filters } from "./admin/Orders";
import Overview from "./admin/Overview";
import { Customers, Emails, Products, System, Webhooks } from "./admin/Tabs";

const TABS = [
  { id: "overview", label: "Visão geral", icon: "📊" },
  { id: "orders", label: "Pedidos", icon: "🧾" },
  { id: "customers", label: "Clientes", icon: "👤" },
  { id: "products", label: "Produtos & links", icon: "🏷" },
  { id: "webhooks", label: "Webhooks", icon: "🔔" },
  { id: "emails", label: "Emails", icon: "✉" },
  { id: "system", label: "Sistema", icon: "⚙" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function Admin() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  // abre a aba de pedidos já filtrada (a key força recriar com o filtro novo)
  const [ordersPreset, setOrdersPreset] = useState<{ key: number; filters: Partial<Filters> }>({ key: 0, filters: {} });

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json() as Promise<{ authenticated: boolean }>)
      .then((d) => setAuthenticated(d.authenticated), () => setAuthenticated(false));
    const fromHash = window.location.hash.slice(1) as Tab;
    if (TABS.some((t) => t.id === fromHash)) setTab(fromHash);
    const onLogout = () => setAuthenticated(false);
    window.addEventListener("admin:logout", onLogout);
    return () => window.removeEventListener("admin:logout", onLogout);
  }, []);

  const go = (next: Tab) => {
    setTab(next);
    window.history.replaceState(null, "", `#${next}`);
  };
  const openOrders = (filters: Partial<Filters>) => {
    setOrdersPreset((p) => ({ key: p.key + 1, filters }));
    go("orders");
  };

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      return setLoginError(data.error ?? "Não foi possível entrar.");
    }
    setPassword("");
    setAuthenticated(true);
  }

  if (authenticated === null) {
    return <div className="flex min-h-screen items-center justify-center bg-[#07050d] text-sm text-white/60">Carregando painel…</div>;
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#07050d] px-4 py-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-6 flex justify-center">
            <BrandLogo href="/" badge="Admin" />
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#120e1c] shadow-2xl">
            <div className="border-b border-white/10 bg-white/[0.04] px-6 py-4">
              <h1 className="text-base font-bold text-white">Acesso administrativo</h1>
              <p className="text-xs text-white/60">Vendas, entregas, clientes e integrações.</p>
            </div>
            <form onSubmit={login} className="space-y-4 p-6">
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-bold text-white">
                  Senha
                </label>
                <input
                  id="admin-password"
                  className="field-input"
                  type="password"
                  required
                  autoFocus
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {loginError && (
                <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                  {loginError}
                </p>
              )}
              <button className="btn-accent w-full">Entrar</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07050d] text-[#f8f7fc]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07050d]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <BrandLogo href="/" badge="Admin" />
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="hidden rounded-lg px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/5 hover:text-white sm:inline-flex">
              Ver site ↗
            </a>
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
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6" aria-label="Seções do painel">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`shrink-0 cursor-pointer border-b-2 px-3 py-2.5 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                tab === t.id ? "border-pink-500 text-white" : "border-transparent text-white/55 hover:text-white"
              }`}
            >
              <span aria-hidden="true" className="mr-1.5">
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="mb-5 text-2xl font-extrabold tracking-tight">{TABS.find((t) => t.id === tab)?.label}</h1>
        {tab === "overview" && <Overview onOpenQueue={(status) => openOrders({ status })} />}
        {tab === "orders" && <Orders key={ordersPreset.key} initial={ordersPreset.filters} />}
        {tab === "customers" && <Customers onSearchOrders={(q) => openOrders({ q })} />}
        {tab === "products" && <Products />}
        {tab === "webhooks" && <Webhooks onOpenOrderSearch={(q) => openOrders({ q })} />}
        {tab === "emails" && <Emails onCompose={() => go("orders")} />}
        {tab === "system" && <System />}
      </main>
    </div>
  );
}
