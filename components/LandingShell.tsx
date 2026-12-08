import { BRAND } from "@/lib/brand";
import BrandLogo from "./BrandLogo";
import { LockIcon } from "./Icons";
import { PaymentBadges } from "./PlatformIcons";

// Fundo, header e rodapé compartilhados pela página inicial e pela etapa de busca do @.
export default function LandingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] overflow-x-clip bg-[#090611] text-white">
      {/* Soft, restrained studio lighting (no noisy wireframe grid) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-56 left-1/2 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-fuchsia-700/14 blur-[160px]" />
        <div className="absolute top-[420px] -left-48 h-[420px] w-[420px] rounded-full bg-purple-800/12 blur-[150px]" />
        <div className="absolute top-[500px] -right-48 h-[420px] w-[460px] rounded-full bg-orange-600/8 blur-[150px]" />
      </div>

      <header className="relative z-20 border-b border-white/[0.06] bg-[#090611]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-4.5">
          <BrandLogo />
          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-white/60 sm:text-xs">
            <LockIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span className="hidden sm:inline">No password required · 100% safe</span>
            <span className="sm:hidden">No password · Safe</span>
          </div>
        </div>
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#07040e] px-5 pt-9 pb-24 text-xs text-white/45 sm:py-9">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex flex-col items-center gap-2.5 text-center sm:items-start sm:text-left">
            <BrandLogo variant="mono" href="" className="h-[24px] w-auto opacity-80" />
            <p className="text-white/55">
              Support:{" "}
              <a
                href={`mailto:${BRAND.replyTo}`}
                className="text-white/80 underline decoration-white/25 underline-offset-2 transition hover:text-white"
              >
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
