import Link from "next/link";
import EquivalentTimes from "@/components/EquivalentTimes";
import GearAffiliate from "@/components/GearAffiliate";
import HeatAdjuster from "@/components/HeatAdjuster";
import KofiLink from "@/components/KofiLink";
import PaceChart from "@/components/PaceChart";
import PopularLandings from "@/components/PopularLandings";
import RacePlan from "@/components/RacePlan";
import ResultViewTracker from "@/components/ResultViewTracker";
import ShareButtons from "@/components/ShareButtons";
import TrainingPaces from "@/components/TrainingPaces";
import { metersOf, paceSecondsPerKmToString } from "@/lib/distance";
import type { RaceInput } from "@/lib/encoding";
import { equivalentTimes } from "@/lib/equivalents";
import { getDict, interpolate } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locales";
import { consensusSeconds, nextSubTargetGap, predictAll, vdotFromRace } from "@/lib/predict";
import { KOFI_URL } from "@/lib/site";
import { formatSignedDelta, formatTime, formatTimeJa } from "@/lib/time";
import { planForFullSeconds } from "@/lib/training";
import { trainingPaces } from "@/lib/training-paces";

interface Props {
  input: RaceInput;
  locale: Locale;
  /** absolute or relative URL of the current page (used for share + back link) */
  pageUrl: string;
  /** when true, show the "← Try another input" link back to home */
  showBackLink?: boolean;
}

/**
 * Shared result render used by both `/result/[hash]` (share-friendly) and
 * `/predict/[slug]` (SEO landings). Pure view + data composition; metadata and
 * structured data live in the route file that imports this.
 */
export default function ResultView({ input, locale, pageUrl, showBackLink = true }: Props) {
  const t = getDict(locale);
  const fromMeters = metersOf(input.fromKey);
  const toMeters = metersOf(input.toKey);
  const preds = predictAll(fromMeters, input.fromTimeSec, toMeters);
  const consensus = consensusSeconds(preds);
  const avgPaceSec = consensus / (toMeters / 1000);
  const sub = nextSubTargetGap(consensus, toMeters);
  const fullSec =
    Math.abs(toMeters - 42195) < 1
      ? consensus
      : (predictAll(fromMeters, input.fromTimeSec, 42195)[0]?.seconds ?? consensus);
  const planMeta = planForFullSeconds(fullSec);
  const tierText = t.trainingTier[planMeta.key];

  const vdot = vdotFromRace(fromMeters, input.fromTimeSec);
  const paces = trainingPaces(vdot);
  const equivalents = equivalentTimes(input.fromKey, input.fromTimeSec);

  const shareText = `${t.distances[input.fromKey]} ${formatTime(input.fromTimeSec, { forceHours: true })} → ${t.distances[input.toKey]} ${formatTime(consensus, { forceHours: true })}`;

  const fastest = preds.reduce((a, b) => (a.seconds < b.seconds ? a : b));
  const slowest = preds.reduce((a, b) => (a.seconds > b.seconds ? a : b));

  const subTargetDelta = sub
    ? sub.achieved
      ? formatSignedDelta(sub.gapSec)
      : formatSignedDelta(sub.gapSec).replace(/^\+/, "")
    : null;
  const subTargetText = sub
    ? interpolate(sub.achieved ? t.subTargets.inReach : t.subTargets.awayBy, {
        delta: subTargetDelta ?? "",
      })
    : null;
  const subTargetLabel = sub ? t.subTargets[sub.target.key as keyof typeof t.subTargets] : null;

  const isRaceDistance = input.toKey === "full" || input.toKey === "half" || input.toKey === "30k";

  return (
    <div className="space-y-6">
      <ResultViewTracker fromKey={input.fromKey} toKey={input.toKey} />
      <section className="border-b border-(--rule) pb-6">
        <div className="text-xs text-(--muted)">
          {t.distances[input.fromKey]}{" "}
          <span className="site-num font-normal">
            {formatTime(input.fromTimeSec, { forceHours: true })}
          </span>{" "}
          → {t.distances[input.toKey]}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 text-center sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end sm:gap-4">
          <div>
            <div className="text-[10px] font-semibold text-(--muted) sm:text-xs">
              {t.result.optimistic}
            </div>
            <div className="site-num mt-1 text-lg sm:text-xl md:text-2xl">
              {formatTime(fastest.seconds, { forceHours: true })}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-(--muted) sm:text-xs">
              {t.result.median}
            </div>
            <h1 className="site-num mx-auto mt-1 w-fit whitespace-nowrap text-3xl sm:text-4xl md:text-6xl">
              {formatTime(consensus, { forceHours: true })}
            </h1>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-(--muted) sm:text-xs">
              {t.result.conservative}
            </div>
            <div className="site-num mt-1 text-lg sm:text-xl md:text-2xl">
              {formatTime(slowest.seconds, { forceHours: true })}
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-(--muted)">
          {locale === "ja" && <span>{formatTimeJa(consensus)}</span>}
          <span>
            {t.result.pacePerKm} ≈{" "}
            <span className="site-num font-normal text-(--ink)">
              {paceSecondsPerKmToString(avgPaceSec)}
            </span>
          </span>
        </div>

        {sub && subTargetText && subTargetLabel && (
          <p className="mt-5 text-sm">
            {subTargetLabel} {subTargetText}
          </p>
        )}
      </section>

      <section className="site-section space-y-3">
        <h2 className="text-lg font-bold">{t.result.threeModelTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {preds.map((p) => {
            const labelKey = p.model === "riegelElite" ? "riegelElite" : p.model;
            return (
              <article key={p.model}>
                <h3 className="text-xs font-semibold text-(--muted)">
                  {labelKey === "riegel" && t.models.riegel}
                  {labelKey === "vdot" && t.models.vdot}
                  {labelKey === "riegelElite" && t.models.riegelElite}
                </h3>
                <div className="site-num text-2xl">
                  {formatTime(p.seconds, { forceHours: true })}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-(--muted)">
                  {labelKey === "riegel" && t.models.riegelDesc}
                  {labelKey === "vdot" && t.models.vdotDesc}
                  {labelKey === "riegelElite" && t.models.riegelEliteDesc}
                </p>
              </article>
            );
          })}
        </div>
        <p className="text-[11px] text-(--muted)">
          {t.result.rangeLabel}: {formatTime(slowest.seconds, { forceHours: true })} −{" "}
          {formatTime(fastest.seconds, { forceHours: true })} (
          {formatSignedDelta(slowest.seconds - fastest.seconds).replace(/^[+−]/, "")})
        </p>
      </section>

      <EquivalentTimes rows={equivalents} highlightKey={input.toKey} />

      <TrainingPaces vdot={vdot} paces={paces} />

      {/* Env-gated: renders null until NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG is set. */}
      <GearAffiliate
        locale={locale}
        tier={planMeta.key}
        tierLabel={tierText.tier}
        placement="training"
      />

      {isRaceDistance && <RacePlan totalKm={toMeters / 1000} totalSec={consensus} />}

      <section className="site-section">
        <h2 className="mb-3 text-sm font-bold">
          {t.result.paceLapTitle} ({t.distances[input.toKey]})
        </h2>
        <PaceChart totalKm={toMeters / 1000} avgPaceSec={avgPaceSec} />
      </section>

      {isRaceDistance && <HeatAdjuster baselineSec={consensus} distanceMeters={toMeters} />}

      <section className="site-section">
        <h2 className="mb-1 text-sm font-bold">
          {t.result.trainingTitle} ({tierText.tier})
        </h2>
        <p className="mb-3 text-xs leading-relaxed text-(--muted)">
          {locale === "en"
            ? `${t.result.trainingNote}${formatTime(fullSec, { forceHours: true })} marathon.`
            : `${formatTime(fullSec, { forceHours: true })} ${t.result.trainingNote}`}
        </p>
        <dl className="mb-4 grid grid-cols-3 gap-2 text-center">
          <div className="border-t border-(--rule) pt-2">
            <dt className="text-[10px] text-(--muted)">{t.result.monthly}</dt>
            <dd className="site-num text-base">
              {planMeta.monthlyKm[0]}–{planMeta.monthlyKm[1]}km
            </dd>
          </div>
          <div className="border-t border-(--rule) pt-2">
            <dt className="text-[10px] text-(--muted)">{t.result.weekly}</dt>
            <dd className="site-num text-base">
              {planMeta.weeklyKm[0]}–{planMeta.weeklyKm[1]}km
            </dd>
          </div>
          <div className="border-t border-(--rule) pt-2">
            <dt className="text-[10px] text-(--muted)">{t.result.longRun}</dt>
            <dd className="site-num text-base">
              {planMeta.longRunKm[0]}–{planMeta.longRunKm[1]}km
            </dd>
          </div>
        </dl>
        <ul className="mb-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
          {[tierText.w1, tierText.w2, tierText.w3].map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <p className="text-[11px] leading-relaxed text-(--muted)">{tierText.comment}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold">{t.result.shareTitle}</h2>
        <ShareButtons url={pageUrl} text={shareText} />
        {showBackLink && (
          <div className="pt-2 text-xs">
            <Link href="/" className="site-text-link">
              {t.result.backCta}
            </Link>
          </div>
        )}
      </section>

      {/* Soft tip after share — intent is highest post-prediction. */}
      <section className="site-section">
        <h2 className="text-sm font-bold">{t.support.title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-(--muted)">{t.support.body}</p>
        <KofiLink
          href={KOFI_URL}
          label={t.support.cta}
          surface="result"
          className="site-text-link mt-3 inline-flex text-sm font-semibold"
        />
      </section>

      <PopularLandings
        locale={locale}
        limit={6}
        title={t.home.relatedHeading}
        filter={(p) =>
          (p.fromKey === input.fromKey || p.toKey === input.toKey) &&
          !(
            p.fromKey === input.fromKey &&
            p.toKey === input.toKey &&
            p.fromTimeSec === input.fromTimeSec
          )
        }
      />
    </div>
  );
}
