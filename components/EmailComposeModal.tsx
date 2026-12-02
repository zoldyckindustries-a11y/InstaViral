"use client";

import { useEffect, useState } from "react";

// btoa sozinho quebra com acentos e emojis: converte para bytes UTF-8 antes.
const toB64 = (text: string) =>
  window.btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(""));

interface Progress {
  total: number;
  sent: number | null;
  failed: number | null;
  error: string | null;
}

const VARIABLES = ["{{username}}", "{{email}}", "{{followers}}", "{{orderId}}"];

export default function EmailComposeModal({ orderIds, onClose }: { orderIds: string[]; onClose: () => void }) {
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("<p>Hi @{{username}},</p>\n<p></p>");
  const [batchId, setBatchId] = useState("");
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  useEffect(() => {
    if (!batchId) return;
    const timer = setInterval(async () => {
      const response = await fetch(`/api/admin/email?batchId=${batchId}`);
      if (!response.ok) return;
      const data = (await response.json()) as Progress;
      setProgress(data);
      if ((data.sent ?? 0) + (data.failed ?? 0) >= data.total) {
        clearInterval(timer);
        setBusy(false);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [batchId]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderIds, subject, htmlB64: toB64(html) }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => null)) as { batchId?: string; error?: string } | null;
    if (response?.ok && data?.batchId) setBatchId(data.batchId);
    else {
      setError(data?.error || `Falha no envio (${response?.status ?? "sem conexão"})`);
      setBusy(false);
    }
  }

  const done = (progress?.sent ?? 0) + (progress?.failed ?? 0);
  const total = progress?.total ?? 1;
  const pct = Math.min(100, Math.round((done / Math.max(1, total)) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compose-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form
        onSubmit={send}
        className="animate-flyout-in w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#120e1c] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-white/[0.04] px-6 py-4">
          <div>
            <h2 id="compose-title" className="text-base font-bold text-white">
              Enviar email em lote
            </h2>
            <p className="text-xs text-white/60">
              {orderIds.length} pedido(s) selecionado(s) · Um email por endereço único.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="email-subject" className="mb-1.5 block text-sm font-bold text-white">
              Subject (em inglês)
            </label>
            <input
              id="email-subject"
              className="field-input"
              required
              placeholder="Your order update"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="email-html" className="text-sm font-bold text-white">
                Mensagem (HTML)
              </label>
              <div className="flex flex-wrap gap-1">
                {VARIABLES.map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => setHtml((prev) => `${prev}${prev.endsWith(" ") || prev.endsWith("\n") ? "" : " "}${token}`)}
                    className="cursor-pointer rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-white/75 transition-colors hover:border-pink-500/50 hover:text-white"
                    title={`Inserir ${token}`}
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="email-html"
              className="field-input h-52 font-mono text-xs leading-relaxed sm:text-sm"
              required
              value={html}
              onChange={(e) => setHtml(e.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
              {error}
            </p>
          )}

          {batchId && (
            <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                className="h-2 w-full overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="tabular text-xs font-semibold text-white/75">
                {progress
                  ? `${progress.sent ?? 0} enviados, ${progress.failed ?? 0} falhas de ${progress.total} (${pct}%)`
                  : "Na fila de envio..."}
              </p>
              {progress?.error && <p className="text-xs text-red-400">{progress.error}</p>}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-end">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Fechar
            </button>
            <button type="submit" className="btn-accent" disabled={busy}>
              {busy ? "Enviando..." : "Enviar via Resend"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
