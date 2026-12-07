import { BRAND } from "@/lib/brand";
import BrandLogo from "./BrandLogo";
import { LockIcon } from "./Icons";
import { PaymentBadges } from "./PlatformIcons";

// Fundo, header e rodapé compartilhados pela página inicial e pela etapa de busca do @.
export default function LandingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] overflow-x-clip bg-[#08050f] text-white">
      {/* Ambient lighting & subtle architectural grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-grid-subtle absolute inset-0 opacity-75" />
        <div className="absolute -top-44 left-1/2 h-[540px] w-[720px] -translate-x-1/2 rounded-full bg-fuchsia-600/18 blur-[150px]" />
        <div className="absolute top-[360px] -left-40 h-[480px] w-[480px] rounded-full bg-purple-700/18 blur-[150px]" />
        <div className="absolute top-[460px] -right-40 h-[460px] w-[520px] rounded-full bg-orange-600/12 blur-[150px]" />
      </div>

      <header className="relative z-20 border-b border-white/[0.07] bg-[#08050f]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-2 px-4 py-3.5 sm:gap-4 sm:px-8 sm:py-4">
          <div className="shrink-0">
            <BrandLogo />
          </div>
          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10.5px] font-semibold text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:gap-2 sm:px-4 sm:text-xs">
            <LockIcon className="h-3 w-3 shrink-0 text-emerald-400 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">100% Safe · No Password · Real Followers</span>
            <span className="sm:hidden">No Password · Safe</span>
          </div>
        </div>
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 border-t border-white/[0.07] bg-[#06040c]/80 px-5 py-8 text-xs text-white/45">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
            <BrandLogo variant="wordmark" href="" className="h-[18px] w-auto opacity-85" />
            <p className="font-medium text-white/60">
              Support:{" "}
              <a href={`mailto:${BRAND.replyTo}`} className="text-white/80 underline decoration-white/25 underline-offset-2 transition hover:text-white">
                {BRAND.replyTo}
              </a>
            </p>
            <p className="text-[11px] text-white/35">
              {BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.
            </p>
          </div>
          <PaymentBadges />
        </div>
      </footer>
    </div>
  );
}
