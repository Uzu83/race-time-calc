"use client";

import { track } from "@vercel/analytics";

export type GearAffiliatePlacement = "hero" | "training";

interface Props {
  href: string;
  label: string;
  tier: string;
  placement: GearAffiliatePlacement;
}

/** Client wrapper so we can fire Vercel Analytics on affiliate outbound clicks. */
export default function GearAffiliateLink({ href, label, tier, placement }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={() => {
        track("affiliate_click", { partner: "amazon", surface: "shoes", tier, placement });
      }}
      className="site-btn-secondary mt-3"
    >
      <span>{label}</span>
      <span aria-hidden className="text-base leading-none">
        ↗
      </span>
    </a>
  );
}
