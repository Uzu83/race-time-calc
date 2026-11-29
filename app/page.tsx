import type { Metadata } from "next";
import CalcForm from "@/components/CalcForm";
import JsonLd from "@/components/JsonLd";
import PopularLandings from "@/components/PopularLandings";
import QuickPresets from "@/components/QuickPresets";
import { getServerDict } from "@/lib/i18n/server";
import { webApplicationLd } from "@/lib/seo-jsonld";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: { canonical: "/" } };
}

export default async function Home() {
  const { locale, t } = await getServerDict();
  return (
    <div className="space-y-10">
      <JsonLd data={webApplicationLd(t.meta, locale)} />
      <section className="space-y-4 text-center">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
          {t.home.titleA}
          <br />
          <span className="whitespace-nowrap">
            {t.home.titleHighlight}
            {t.home.titleB}
          </span>
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-(--muted) md:text-base">
          {t.home.tagline}
        </p>
      </section>

      <CalcForm />

      <QuickPresets />

      <section className="site-section">
        <h2 className="mb-2 text-sm font-semibold">{t.home.featuresHeading}</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-(--muted)">
          <li>{t.home.feat1}</li>
          <li>{t.home.feat2}</li>
          <li>{t.home.feat3}</li>
          <li>{t.home.feat4}</li>
        </ul>
      </section>

      <PopularLandings locale={locale} limit={12} />
    </div>
  );
}
