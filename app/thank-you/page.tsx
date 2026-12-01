import BrandLogo from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";

export default function ThankYou() {
  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#161513]">
      <header className="border-b border-[#e6e3dc] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <a href="/" className="text-sm font-medium text-[#5c5852] hover:text-[#161513]">
            Back to home
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-12 sm:px-6 sm:py-16">
        <div className="surface-card overflow-hidden">
          <div className="border-b border-[#e6e3dc] bg-[#f1efea]">
            <img
              src="/images/verification-studio.jpg"
              alt="Frosted confirmation card with crimson verification seal on travertine stone"
              className="h-44 w-full object-cover"
              loading="eager"
            />
          </div>
          <div className="p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#059669]">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
                <path
                  d="M16.25 5.625L7.656 14.375L3.75 10.398"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Order received
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#161513] sm:text-3xl">
              Thank you for your order
            </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5c5852] sm:text-base">
            Once your payment is approved, a confirmation email will be sent to the address you entered at checkout.
          </p>

          <div className="mt-6 space-y-3 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">
              Before delivery begins
            </p>
            <ul className="space-y-2.5 text-sm text-[#5c5852]">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#161513]" aria-hidden="true" />
                <span>Keep your Instagram profile set to <strong className="font-semibold text-[#161513]">public</strong> until delivery is complete.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#161513]" aria-hidden="true" />
                <span>Need help? Reply to your confirmation email (or write to {BRAND.replyTo}) with your order ID.</span>
              </li>
            </ul>
          </div>

          <div className="mt-6">
            <a href="/" className="btn-primary w-full">
              Return to {BRAND.name}
            </a>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}
