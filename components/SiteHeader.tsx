"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICES_CATALOG, type PlatformId, type ServiceId } from "@/lib/catalog";
import BrandLogo from "./BrandLogo";

type MenuCategory = PlatformId | "ongoing";

interface FlyoutItem {
  id: string;
  title: string;
  subtitle: string;
  serviceId?: ServiceId;
  href?: string;
  icon: "followers" | "likes" | "views" | "comments" | "rocket" | "shield";
}

const CATEGORIES: Array<{ id: MenuCategory; label: string; dividerBefore?: boolean }> = [
  { id: "instagram", label: "Instagram" },
  { id: "ongoing", label: "Audience Types", dividerBefore: true },
];

function CategoryOutlineIcon({ id }: { id: MenuCategory }) {
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4.5 w-4.5 text-pink-400">
        <rect x="2.8" y="2.8" width="14.4" height="14.4" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="14" cy="6" r="0.9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4.5 w-4.5 text-orange-400">
      <path d="M4 13.5L8 9.5L10.8 12.3L16 6.5M16 6.5H12.5M16 6.5V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ItemOutlineIcon({ icon }: { icon: FlyoutItem["icon"] }) {
  if (icon === "followers") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-purple-300">
        <circle cx="8" cy="6.5" r="2.8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.8 15.8C2.8 13.2 5 11.5 8 11.5C11 11.5 13.2 13.2 13.2 15.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M15.5 6.8V10.4M13.7 8.6H17.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === "likes") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-pink-300">
        <path d="M10 16.2C10 16.2 3.4 11.9 3.4 7.4C3.4 5.1 5.1 3.5 7.2 3.5C8.5 3.5 9.5 4.2 10 5C10.5 4.2 11.5 3.5 12.8 3.5C14.9 3.5 16.6 5.1 16.6 7.4C16.6 11.9 10 16.2 10 16.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (icon === "views") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-orange-300">
        <path d="M2.4 10C4 6.9 6.8 5.2 10 5.2C13.2 5.2 16 6.9 17.6 10C16 13.1 13.2 14.8 10 14.8C6.8 14.8 4 13.1 2.4 10Z" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (icon === "comments") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-violet-300">
        <path d="M3.8 5.5C3.8 4.5 4.6 3.7 5.6 3.7H14.4C15.4 3.7 16.2 4.5 16.2 5.5V11.8C16.2 12.8 15.4 13.6 14.4 13.6H8L4.8 16.2V13.6H5.6C4.6 13.6 3.8 12.8 3.8 11.8V5.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (icon === "rocket") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-300">
        <path d="M4 13.5L8 9.5L10.8 12.3L16 6.5M16 6.5H12.5M16 6.5V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 shrink-0 text-fuchsia-300">
      <path d="M10 3L15.5 5.2V9.5C15.5 13.2 13.1 16 10 17C6.9 16 4.5 13.2 4.5 9.5V5.2L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function getItemsForCategory(category: MenuCategory): FlyoutItem[] {
  if (category === "ongoing") {
    return [
      {
        id: "mixed-audience",
        title: "Real Followers",
        subtitle: "Best value · Quick credibility boost",
        href: "/plans?niche=aleatorio",
        icon: "rocket",
      },
      {
        id: "niche-targeted",
        title: "Niche-Targeted Followers",
        subtitle: "Recommended · Qualified audience",
        href: "/plans?niche=nichado",
        icon: "shield",
      },
    ];
  }

  return SERVICES_CATALOG.filter((s) => s.platform === category).map((s) => ({
    id: s.id,
    title: s.shortName,
    subtitle: s.cardSubtitle,
    serviceId: s.id,
    icon: s.id.endsWith("likes")
      ? "likes"
      : s.id.endsWith("views")
        ? "views"
        : s.id.endsWith("comments")
          ? "comments"
          : "followers",
  }));
}

export default function SiteHeader({
  onSelectService,
}: {
  onSelectService?: (id: ServiceId) => void;
}) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("instagram");
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function handleItemClick(item: FlyoutItem) {
    setServicesOpen(false);
    setMobileOpen(false);
    if (item.href) {
      window.location.href = item.href;
      return;
    }
    if (item.serviceId) {
      if (onSelectService) {
        onSelectService(item.serviceId);
      } else {
        window.location.href = `/plans`;
      }
    }
  }

  const rightItems = getItemsForCategory(activeCategory);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07050d]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-7">
          <BrandLogo />

          <nav aria-label="Primary" className="hidden items-center gap-5 text-sm font-semibold md:flex">
            <div
              ref={dropdownRef}
              className="relative"
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                onMouseEnter={() => setServicesOpen(true)}
                onClick={() => setServicesOpen((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 transition-colors ${
                  servicesOpen ? "text-pink-400" : "text-white/80 hover:text-white"
                }`}
              >
                <span>Services</span>
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform ${servicesOpen ? "rotate-180" : ""}`}
                >
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {servicesOpen && (
                <div className="animate-flyout-in absolute top-full left-0 z-50 pt-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-56 rounded-2xl border border-white/15 bg-[#120e1e]/95 p-2 shadow-2xl shadow-black/70 backdrop-blur-xl">
                      {CATEGORIES.map((cat) => {
                        const active = activeCategory === cat.id;
                        return (
                          <div key={cat.id}>
                            {cat.dividerBefore && <div className="my-1.5 border-t border-white/10" />}
                            <button
                              type="button"
                              onMouseEnter={() => setActiveCategory(cat.id)}
                              onClick={() => setActiveCategory(cat.id)}
                              className={`group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-all duration-150 ${
                                active
                                  ? "bg-white/10 font-bold text-white"
                                  : "font-semibold text-white/70 hover:bg-white/[0.06] hover:text-white"
                              }`}
                            >
                              <span className="inline-flex items-center gap-3">
                                <CategoryOutlineIcon id={cat.id} />
                                <span>{cat.label}</span>
                              </span>
                              <svg
                                viewBox="0 0 12 12"
                                fill="none"
                                aria-hidden="true"
                                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                  active ? "translate-x-0.5 text-white" : "text-white/40 group-hover:translate-x-0.5"
                                }`}
                              >
                                <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div
                      key={activeCategory}
                      className="w-72 rounded-2xl border border-white/15 bg-[#120e1e]/95 p-2 shadow-2xl shadow-black/70 backdrop-blur-xl"
                    >
                      {rightItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleItemClick(item)}
                          style={{ animationDelay: `${idx * 35}ms` }}
                          className="animate-fade-up group flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 hover:translate-x-0.5 hover:bg-white/[0.08]"
                        >
                          <span className="transition-transform duration-150 group-hover:scale-110">
                            <ItemOutlineIcon icon={item.icon} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{item.title}</p>
                            <p className="text-xs text-white/60">{item.subtitle}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a href="/plans" className="text-white/75 transition-colors hover:text-white">
              Packages
            </a>
            <a href="/#faq" className="text-white/75 transition-colors hover:text-white">
              FAQ
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/80 sm:inline-flex">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5 text-amber-400">
              <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 7V5.2C5.5 3.8 6.6 2.8 8 2.8C9.4 2.8 10.5 3.8 10.5 5.2V7" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>100% Safe · No password · Real followers</span>
          </span>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5">
              {mobileOpen ? (
                <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              ) : (
                <path d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0d0a16] px-4 py-4 md:hidden">
          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                    activeCategory === cat.id
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      : "bg-white/5 text-white/65"
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {rightItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left"
                >
                  <ItemOutlineIcon icon={item.icon} />
                  <div>
                    <p className="text-xs font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-white/60">{item.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
