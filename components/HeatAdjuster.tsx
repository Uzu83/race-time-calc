"use client";

import { useState } from "react";
import { adjustedTime, paceMultiplierForTemp } from "@/lib/heat";
import { useI18n } from "@/lib/i18n/Provider";
import { formatTime } from "@/lib/time";

interface Props {
  baselineSec: number;
  distanceMeters: number;
}

export default function HeatAdjuster({ baselineSec, distanceMeters }: Props) {
  const { t } = useI18n();
  const [temp, setTemp] = useState(15);
  const adj = adjustedTime(baselineSec, temp, distanceMeters);
  const slowdownPct = (paceMultiplierForTemp(temp, distanceMeters) - 1) * 100;
  return (
    <section className="site-section">
      <h2 className="mb-1 text-sm font-bold">{t.result.heatTitle}</h2>
      <p className="mb-4 text-xs leading-relaxed text-(--muted)">{t.result.heatSub}</p>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="temp" className="text-xs font-medium">
            {t.result.heatTemp}
          </label>
          <span className="site-num text-lg">{temp}°C</span>
        </div>
        <input
          id="temp"
          type="range"
          min={-5}
          max={35}
          step={1}
          value={temp}
          onChange={(e) => setTemp(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-[10px] text-(--muted)">
          <span>−5°C</span>
          <span>10°C</span>
          <span>20°C</span>
          <span>35°C</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-center">
        <div className="border-t border-(--rule) pt-3">
          <div className="text-[10px] text-(--muted)">{t.result.heatAdjusted}</div>
          <div className="site-num text-2xl">{formatTime(adj, { forceHours: adj >= 3600 })}</div>
        </div>
        <div className="border-t border-(--rule) pt-3">
          <div className="text-[10px] text-(--muted)">Δ</div>
          <div className="site-num text-2xl">+{slowdownPct.toFixed(1)}%</div>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-(--muted)">{t.result.heatNote}</p>
    </section>
  );
}
