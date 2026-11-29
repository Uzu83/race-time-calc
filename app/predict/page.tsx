import type { Metadata } from "next";
import Link from "next/link";
import { DISTANCES } from "@/lib/distance";
import { getServerDict } from "@/lib/i18n/server";
import { allPresets, landingSlug } from "@/lib/seo-landings";
import { formatTime } from "@/lib/time";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerDict();
  return {
    title: t.predict.indexTitle,
    description: t.predict.indexTagline,
    alternates: { canonical: "/predict" },
  };
}

export default async function PredictIndex() {
  const { t } = await getServerDict();
  const presets = allPresets();
  return (
    <article className="space-y-6">
      <header className="space-y-2 text-center">
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{t.predict.indexTitle}</h1>
        <p className="mx-auto max-w-xl text-sm text-(--muted)">{t.predict.indexTagline}</p>
      </header>
      <ul className="sm:grid sm:grid-cols-2 sm:gap-x-6">
        {presets.map((p) => {
          const slug = landingSlug(p);
          const paceSec = p.fromTimeSec / (DISTANCES[p.fromKey] / 1000);
          const pace =
            Math.floor(paceSec / 60) +
            "'" +
            Math.round(paceSec - Math.floor(paceSec / 60) * 60)
              .toString()
              .padStart(2, "0") +
            '"/km';
          return (
            <li key={slug}>
              <Link href={`/predict/${slug}`} className="site-row-link text-sm">
                <span className="font-mono">
                  {t.distances[p.fromKey]} {formatTime(p.fromTimeSec)}
                </span>
                <span className="text-(--muted)">→ {t.distances[p.toKey]}</span>
                <span className="ml-auto text-xs text-(--muted)">{pace}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
