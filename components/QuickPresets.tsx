"use client";

import Link from "next/link";
import { DISTANCES, type DistanceKey, paceSecondsPerKmToString } from "@/lib/distance";
import { encodeInput } from "@/lib/encoding";
import { useI18n } from "@/lib/i18n/Provider";
import { formatTime } from "@/lib/time";

interface Preset {
  fromKey: DistanceKey;
  fromTimeSec: number;
  toKey: DistanceKey;
  highlight?: boolean;
}

const PRESETS: Preset[] = [
  { fromKey: "10k", fromTimeSec: 50 * 60, toKey: "full", highlight: true },
  { fromKey: "10k", fromTimeSec: 45 * 60, toKey: "full" },
  { fromKey: "10k", fromTimeSec: 40 * 60, toKey: "full" },
  { fromKey: "5k", fromTimeSec: 25 * 60, toKey: "full" },
  { fromKey: "5k", fromTimeSec: 22 * 60, toKey: "full" },
  { fromKey: "half", fromTimeSec: 1 * 3600 + 50 * 60, toKey: "full" },
  { fromKey: "half", fromTimeSec: 1 * 3600 + 35 * 60, toKey: "full" },
  { fromKey: "half", fromTimeSec: 1 * 3600 + 25 * 60, toKey: "full" },
];

export default function QuickPresets() {
  const { t } = useI18n();
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold">{t.home.quickHeading}</h2>
        <p className="mt-0.5 text-xs text-(--muted)">{t.home.quickSub}</p>
      </div>
      <div className="sm:grid sm:grid-cols-2 sm:gap-x-6">
        {PRESETS.map((p) => {
          const hash = encodeInput({
            fromKey: p.fromKey,
            fromTimeSec: p.fromTimeSec,
            toKey: p.toKey,
          });
          const paceSec = p.fromTimeSec / (DISTANCES[p.fromKey] / 1000);
          return (
            <Link key={hash} href={`/result/${hash}`} className="site-row-link">
              <div className="text-sm">
                <div className="site-num">
                  {t.distances[p.fromKey]} {formatTime(p.fromTimeSec)}
                </div>
                <div className="text-[11px] font-normal text-(--muted)">
                  {paceSecondsPerKmToString(paceSec)}
                </div>
              </div>
              <div className="text-(--muted)">→ {t.distances[p.toKey]}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
