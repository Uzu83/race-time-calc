import Link from "next/link";
import { DISTANCES } from "@/lib/distance";
import { getDict } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locales";
import { allPresets, type LandingPreset, landingSlug } from "@/lib/seo-landings";
import { formatTime, splitRoundedMinutesSeconds } from "@/lib/time";

interface Props {
  locale: Locale;
  /** Optional limit (default: all presets) */
  limit?: number;
  /** Optional preset filter to scope what's shown (e.g. only 10K → full) */
  filter?: (p: LandingPreset) => boolean;
  /** Optional title override */
  title?: string;
}

/**
 * Server component — shown on the home page and as internal "you might also try"
 * footer on result pages. Pure SEO + UX hub.
 */
export default function PopularLandings({ locale, limit, filter, title }: Props) {
  const t = getDict(locale);
  const presets = allPresets().filter(filter ?? (() => true));
  const sliced = limit ? presets.slice(0, limit) : presets;
  if (sliced.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold">{title ?? t.home.popularHeading}</h2>
      <ul className="sm:grid sm:grid-cols-2 sm:gap-x-6">
        {sliced.map((p) => {
          const slug = landingSlug(p);
          const fromPace = p.fromTimeSec / (DISTANCES[p.fromKey] / 1000);
          return (
            <li key={slug}>
              <Link href={`/predict/${slug}`} className="site-row-link text-xs">
                <span className="font-mono">
                  {t.distances[p.fromKey]} {formatTime(p.fromTimeSec)}
                </span>
                <span className="text-(--muted)">→ {t.distances[p.toKey]}</span>
                <span className="ml-auto text-[10px] text-(--muted)">{fmtPace(fromPace)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function fmtPace(secPerKm: number): string {
  const { m, s } = splitRoundedMinutesSeconds(secPerKm);
  return `${m}'${s.toString().padStart(2, "0")}"/km`;
}
