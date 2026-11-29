"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n/cookie";
import { LOCALE_NAMES, LOCALES, type Locale } from "@/lib/i18n/locales";
import { useI18n } from "@/lib/i18n/Provider";

export default function LanguageSwitcher() {
  const router = useRouter();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);

  function pick(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    // biome-ignore lint/suspicious/noDocumentCookie: simple, sync, broadly supported. Cookie Store API is still partial.
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="site-nav-link"
      >
        <span>{LOCALE_NAMES[locale]}</span>
        <span aria-hidden className="ml-1 text-(--muted)">
          ▾
        </span>
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-label="close"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="site-menu" role="listbox">
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => pick(l)}
                aria-current={l === locale ? "true" : undefined}
              >
                {LOCALE_NAMES[l]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
