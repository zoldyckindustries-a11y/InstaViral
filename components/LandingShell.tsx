import { BRAND } from "@/lib/brand";
import { BrandHexMark } from "./BrandLogo";

// Fundo, header e rodapé compartilhados pela página inicial e pela página de planos.
export default function LandingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0d0916] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[620px] w-[620px] rounded-full bg-fuchsia-700/25 blur-[150px]" />
        <div className="absolute top-[380px] -right-40 h-[520px] w-[620px] rounded-full bg-purple-700/25 blur-[150px]" />
        <div className="absolute top-[520px] left-1/2 h-[380px] w-[420px] -translate-x-1/2 rounded-full bg-orange-600/10 blur-[140px]" />
      </div>

      <header className="relative z-10 border-b border-white/[0.07]">
        <div className="flex items-center justify-between px-6 py-5 sm:px-9">
          <a href="/" aria-label={BRAND.name} className="flex flex-col items-center">
            <BrandHexMark className="h-8 w-8" />
            <span className="mt-0.5 bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text text-[9px] font-bold lowercase text-transparent">
              {BRAND.name}
            </span>
          </a>
          <div className="rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-white/85">
            <span aria-hidden="true">🔒 </span>100% Safe · No password · Real followers
          </div>
        </div>
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 border-t border-white/[0.07] px-6 py-8 text-center text-xs text-white/40">
        {BRAND.name} · Support:{" "}
        <a href={`mailto:${BRAND.replyTo}`} className="underline underline-offset-2 hover:text-white">
          {BRAND.replyTo}
        </a>
        <p className="mt-2">{BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.</p>
      </footer>
    </div>
  );
}
