"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n/Provider";
import { formatSegmentTime, planSplits, type SplitStrategy } from "@/lib/splits";
import { formatTime } from "@/lib/time";

interface Props {
  totalKm: number;
  totalSec: number;
}

export default function RacePlan({ totalKm, totalSec }: Props) {
  const { t } = useI18n();
  const [strategy, setStrategy] = useState<SplitStrategy>("even");
  const rows = useMemo(
    () => planSplits(totalKm, totalSec, strategy),
    [totalKm, totalSec, strategy],
  );

  return (
    <section className="site-section">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold">{t.result.racePlanTitle}</h2>
        <div className="flex flex-wrap gap-1 text-xs" role="tablist" aria-label="strategy">
          {(["even", "negative"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={strategy === s}
              onClick={() => setStrategy(s)}
              className="site-tab"
            >
              {s === "even" ? t.result.racePlanEven : t.result.racePlanNegative}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 text-xs text-(--muted)">{t.result.racePlanSub}</p>
      <div className="overflow-x-auto">
        <table className="site-table">
          <thead>
            <tr>
              <th>{t.result.splitKm}</th>
              <th>{t.result.splitTime}</th>
              <th>{t.result.splitCum}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="site-num text-xs font-normal">{r.label}</td>
                <td className="site-num font-normal">{formatSegmentTime(r.segmentSec)}</td>
                <td className="site-num font-normal text-(--muted)">
                  {formatTime(r.cumulativeSec, { forceHours: r.cumulativeSec >= 3600 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
