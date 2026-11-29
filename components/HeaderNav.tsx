"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import FeedbackEntry from "@/components/FeedbackEntry";
import { useI18n } from "@/lib/i18n/Provider";
import LanguageSwitcher from "./LanguageSwitcher";

export default function HeaderNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  const items = [
    { href: "/", label: t.nav.home, match: (p: string) => p === "/" || p.startsWith("/result") },
    { href: "/pace", label: t.nav.pace, match: (p: string) => p.startsWith("/pace") },
    { href: "/about", label: t.nav.about, match: (p: string) => p.startsWith("/about") },
  ];

  return (
    <header className="site-header">
      <div className="site-header-inner mx-auto max-w-3xl px-4">
        <Link href="/" className="site-brand shrink-0 text-base">
          {t.meta.siteName}
        </Link>
        <nav className="site-nav text-sm">
          {items.map((it) => {
            const active = it.match(pathname ?? "");
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`site-nav-link ${active ? "site-current" : ""}`}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="site-header-tools">
          <FeedbackEntry />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
