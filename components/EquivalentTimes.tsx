"use client";

import { DISTANCES, type DistanceKey, paceSecondsPerKmToString } from "@/lib/distance";
import type { EquivalentRow } from "@/lib/equivalents";
import { useI18n } from "@/lib/i18n/Provider";
import { formatTime } from "@/lib/time";

interface Props {
  rows: EquivalentRow[];
  highlightKey?: DistanceKey;
}

export default function EquivalentTimes({ rows, highlightKey }: Props) {
  const { t } = useI18n();
  return (
    <section className="site-section">
      <h2 className="mb-1 text-sm font-bold">{t.result.equivalentTitle}</h2>
      <p className="mb-3 text-xs text-(--muted)">{t.result.equivalentSub}</p>
      <div className="overflow-x-auto">
        <table className="site-table">
          <thead>
            <tr>
              <th>{t.form.targetDistance}</th>
              <th>{t.form.currentTime}</th>
              <th>{t.form.pace}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isHi = r.key === highlightKey;
              const meters = DISTANCES[r.key];
              const sec = r.seconds;
              const pace = sec / (meters / 1000);
              return (
                <tr key={r.key} className={isHi ? "is-current" : undefined}>
                  <td>
                    {isHi ? <span className="mr-1">▶</span> : null}
                    {t.distances[r.key]}
                  </td>
                  <td className="site-num font-normal">
                    {formatTime(sec, { forceHours: sec >= 3600 })}
                  </td>
                  <td className="site-num text-xs font-normal text-(--muted)">
                    {paceSecondsPerKmToString(pace)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
