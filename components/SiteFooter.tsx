import { BRAND } from "@/lib/brand";
import { SERVICES_CATALOG, type ServiceId } from "@/lib/catalog";
import BrandLogo from "./BrandLogo";
import { InstagramIcon, PaymentBadges } from "./PlatformIcons";

export default function SiteFooter({
  onSelectService,
}: {
  onSelectService?: (id: ServiceId) => void;
}) {
  function renderServiceLink(id: ServiceId, title: string) {
    if (onSelectService) {
      return (
        <button
          type="button"
          onClick={() => onSelectService(id)}
          className="cursor-pointer text-left transition-colors hover:text-white"
        >
          {title}
        </button>
      );
    }
    return (
      <a href={`/plans`} className="transition-colors hover:text-white">
        {title}
      </a>
    );
  }

  return (
    <footer className="border-t border-white/10 bg-[#07050d] pt-12 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
          <div className="col-span-2 space-y-4 md:col-span-1">
            <BrandLogo />
            <p className="text-xs leading-relaxed text-white/55">
              Instagram growth packages. 100% safe, no password required.
            </p>
            <div className="pt-1 text-xs text-white/55">
              <p className="font-bold text-white">Support</p>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <a href={`mailto:${BRAND.replyTo}`} className="hover:text-white">
                    {BRAND.replyTo}
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
              <InstagramIcon className="h-4 w-4" />
              <span>Instagram</span>
            </p>
            <ul className="mt-3 space-y-2 text-xs text-white/55">
              {SERVICES_CATALOG.filter((s) => s.platform === "instagram").map((s) => (
                <li key={s.id}>{renderServiceLink(s.id, s.title)}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold text-white">Quick Links</p>
            <ul className="mt-3 space-y-2 text-xs text-white/55">
              <li><a href="/#choose-type" className="hover:text-white">Compare Followers</a></li>
              <li><a href="/plans" className="hover:text-white">All Packages</a></li>
              <li><a href="/#faq" className="hover:text-white">Common Questions</a></li>
              <li><a href={`mailto:${BRAND.replyTo}`} className="hover:text-white">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <div className="text-[11px] leading-relaxed text-white/45">
            <p>{BRAND.name} ({BRAND.handle}) · {BRAND.replyTo}</p>
            <p className="mt-0.5">
              {BRAND.name} is not affiliated with or endorsed by Instagram or Meta.
            </p>
          </div>
          <PaymentBadges />
        </div>
      </div>
    </footer>
  );
}
