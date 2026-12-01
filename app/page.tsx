import BrandLogo from "@/components/BrandLogo";
import PlanGrid from "@/components/PlanGrid";
import { BRAND } from "@/lib/brand";
import { PLAN_REGISTRY } from "@/lib/plans";

const NICHES = [
  {
    title: "Fashion & Creators",
    tag: "Niche targeted",
    image: "/images/niche-fashion.jpg",
    alt: "Portrait of a creator in warm sunlight holding wildflowers",
  },
  {
    title: "Photography & Art",
    tag: "Visual portfolios",
    image: "/images/niche-photography.jpg",
    alt: "Close-up of a classic Zeiss Ikon rangefinder camera",
  },
  {
    title: "Travel & Outdoors",
    tag: "Global reach",
    image: "/images/niche-travel.jpg",
    alt: "Scenic mountain fjord overlooking blue water",
  },
  {
    title: "Food & Lifestyle",
    tag: "Daily brands",
    image: "/images/niche-lifestyle.jpg",
    alt: "Latte art coffee cup on a bright minimalist tabletop",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Pick a package",
    text: "Choose how many followers you want and select either a mixed audience or a niche-targeted delivery.",
  },
  {
    num: "02",
    title: "Enter your username",
    text: "Provide only your public @username and email address. We never ask for your Instagram password.",
  },
  {
    num: "03",
    title: "Complete checkout",
    text: "Finish payment on the checkout page. As soon as it is approved, confirmation lands in your inbox.",
  },
];

const FAQ = [
  {
    question: "Do you need my password?",
    answer: "No. We only need your public username. You never have to share your login credentials or install any app.",
  },
  {
    question: "Does my profile need to be public?",
    answer: "Yes. Keep your Instagram profile set to public until your delivery is complete so followers can reach it.",
  },
  {
    question: "How do I get help with an order?",
    answer: `Reply directly to any order email we send you (or reach out to ${BRAND.replyTo}) and keep your order ID handy.`,
  },
];

export default function Home() {
  // só os campos públicos vão para o navegador
  const plans = PLAN_REGISTRY.map(({ slug, followers, price }) => ({ slug, followers, price }));

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#161513]">
      <header className="sticky top-0 z-30 border-b border-[#e6e3dc] bg-[#f8f7f4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm font-medium text-[#5c5852] md:flex">
            <a href="#plans" className="transition-colors hover:text-[#161513]">Packages</a>
            <a href="#how-it-works" className="transition-colors hover:text-[#161513]">How it works</a>
            <a href="#faq" className="transition-colors hover:text-[#161513]">FAQ</a>
          </nav>
          <a href="#plans" className="btn-primary !min-h-10 !px-4 !py-2 !text-sm">
            See plans
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-[#e6e3dc]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e6e3dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5c5852] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#e11d48]" aria-hidden="true" />
                Public profiles only · No password required
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-[#161513] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                Grow your Instagram{" "}
                <span className="font-editorial text-[1.08em] font-normal italic text-[#e11d48]">
                  in a flash
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5c5852] sm:text-lg">
                Straightforward follower packages for your profile. Pick a size, confirm your public{" "}
                <span className="font-semibold text-[#161513]">@username</span>, and check out in under a minute.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#plans" className="btn-accent sm:px-7">
                  Browse packages
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                    <path
                      d="M8 3.5V12.5M8 12.5L4 8.5M8 12.5L12 8.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <a href="#how-it-works" className="btn-secondary">
                  How it works
                </a>
              </div>

              <dl className="mt-9 grid grid-cols-1 gap-4 border-t border-[#e6e3dc] pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Access</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#161513]">Zero password needed</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Setup</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#161513]">No app to install</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Updates</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#161513]">Email receipt & support</dd>
                </div>
              </dl>
            </div>

            {/* Hero editorial studio visual + flow summary */}
            <div className="lg:col-span-5">
              <div className="surface-card overflow-hidden p-3 sm:p-4">
                <div className="relative overflow-hidden rounded-xl border border-[#e6e3dc] bg-[#f1efea]">
                  <img
                    src="/images/hero-studio.jpg"
                    alt="Minimalist smartphone resting on travertine stone displaying an Instagram-style photography grid and rising growth curve"
                    className="aspect-[4/3] w-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute top-3 right-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-[#161513] shadow-xs backdrop-blur-xs">
                    @public profiles
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[#f8f7f4] p-3">
                    <span className="tabular text-[11px] font-bold text-[#e11d48]">01</span>
                    <p className="mt-0.5 text-xs font-semibold text-[#161513]">Pick volume</p>
                    <p className="text-[11px] text-[#5c5852]">2k to 400k</p>
                  </div>
                  <div className="rounded-xl bg-[#f8f7f4] p-3">
                    <span className="tabular text-[11px] font-bold text-[#e11d48]">02</span>
                    <p className="mt-0.5 text-xs font-semibold text-[#161513]">Enter @handle</p>
                    <p className="text-[11px] text-[#5c5852]">No password</p>
                  </div>
                  <div className="rounded-xl bg-[#f8f7f4] p-3">
                    <span className="tabular text-[11px] font-bold text-[#e11d48]">03</span>
                    <p className="mt-0.5 text-xs font-semibold text-[#161513]">Get receipt</p>
                    <p className="text-[11px] text-[#5c5852]">Email updates</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Creator niches visual strip */}
        <section className="border-b border-[#e6e3dc] bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                  Built for public profiles
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#161513] sm:text-3xl">
                  From personal feeds to niche brands
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#5c5852]">
                Choose between a broad mixed audience or niche-targeted followers tailored to your profile style.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {NICHES.map((item) => (
                <a
                  key={item.title}
                  href="#plans"
                  className="group relative overflow-hidden rounded-2xl border border-[#e6e3dc] bg-[#f1efea]"
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#161513]/80 via-[#161513]/15 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                    <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                      {item.tag}
                    </span>
                    <p className="mt-1.5 text-sm font-bold text-white sm:text-base">{item.title}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Packages */}
        <section id="plans" className="scroll-mt-20 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                Packages
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161513] sm:text-4xl">
                Choose your follower package
              </h2>
              <p className="mt-3 text-sm text-[#5c5852] sm:text-base">
                Transparent one-time pricing in USD. Switch audience mode below before picking a tier.
              </p>
            </div>

            <PlanGrid plans={plans} />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-[#e6e3dc] bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161513] sm:text-4xl">
                Three simple steps to launch
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="flex flex-col justify-between rounded-2xl border border-[#e6e3dc] bg-[#f8f7f4] p-6"
                >
                  <div>
                    <span className="tabular inline-flex rounded-md border border-[#e6e3dc] bg-white px-2.5 py-1 text-xs font-bold text-[#161513]">
                      {step.num}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-[#161513]">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5c5852]">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
                FAQ
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161513]">
                Common questions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5c5852]">
                Everything you need to know before placing an order. Need help? Write to{" "}
                <a href={`mailto:${BRAND.replyTo}`} className="font-semibold text-[#161513] underline decoration-[#d4cfc5] underline-offset-4 hover:decoration-[#161513]">
                  {BRAND.replyTo}
                </a>
                .
              </p>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {FAQ.map((item) => (
                <details
                  key={item.question}
                  className="group surface-card overflow-hidden transition-colors open:border-[#d4cfc5]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[#161513] select-none sm:px-6">
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e6e3dc] bg-[#f8f7f4] text-[#5c5852] transition-transform duration-150 group-open:rotate-45"
                    >
                      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                        <path
                          d="M8 3.5V12.5M3.5 8H12.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </summary>
                  <div className="border-t border-[#f1efea] px-5 py-4 text-sm leading-relaxed text-[#5c5852] sm:px-6">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e6e3dc] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-[#8a847c]">
              {BRAND.handle} · Support:{" "}
              <a href={`mailto:${BRAND.replyTo}`} className="underline underline-offset-2 hover:text-[#161513]">
                {BRAND.replyTo}
              </a>
            </p>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8a847c] sm:text-right">
            {BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.
          </p>
        </div>
      </footer>
    </div>
  );
}
