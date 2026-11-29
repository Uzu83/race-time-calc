"use client";

import { useI18n } from "@/lib/i18n/Provider";
import { formatPaceRange, type ZoneKey, type ZonePaces } from "@/lib/training-paces";

interface Props {
  vdot: number;
  paces: ZonePaces[];
}

export default function TrainingPaces({ vdot, paces }: Props) {
  const { t } = useI18n();
  const zoneText = (z: ZoneKey) => {
    switch (z) {
      case "easy":
        return { label: t.zones.easy, desc: t.zones.easyDesc };
      case "marathon":
        return { label: t.zones.marathon, desc: t.zones.marathonDesc };
      case "threshold":
        return { label: t.zones.threshold, desc: t.zones.thresholdDesc };
      case "interval":
        return { label: t.zones.interval, desc: t.zones.intervalDesc };
      case "repetition":
        return { label: t.zones.repetition, desc: t.zones.repetitionDesc };
    }
  };

  return (
    <section className="site-section">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold">{t.result.trainingPacesTitle}</h2>
        <span className="font-mono text-xs text-(--muted)">VDOT {vdot.toFixed(1)}</span>
      </div>
      <p className="mb-4 text-xs leading-relaxed text-(--muted)">{t.result.trainingPacesSub}</p>
      <div className="divide-y divide-(--rule) border-t border-(--rule)">
        {paces.map((p) => {
          const { label, desc } = zoneText(p.zone);
          return (
            <div key={p.zone} className="py-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-bold">{label}</h3>
                <span className="site-num text-sm">
                  {formatPaceRange(p.fastSecPerKm, p.slowSecPerKm)}/km
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-(--muted)">{desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
