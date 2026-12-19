import { GlassCard } from "@/components/liquid-glass/glass-card";
import { HERO_STATS } from "@/data/launchpads";

export default function HeroGlassMetrics() {
  return (
    <GlassCard
      live
      blur={1}
      tint={0.22}
      className="grid grid-cols-3 divide-x divide-white/15 rounded-[26px]"
    >
      {HERO_STATS.map((stat) => (
        <div key={stat.label} className="relative z-10 px-4 py-5 text-center sm:px-6 sm:py-6">
          <div
            className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#fff6e8] tabular-nums sm:text-4xl"
            style={{ textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}
          >
            {stat.value}
          </div>
          <div
            className="mt-1 text-[11px] font-medium text-[#d4cec5] sm:text-xs"
            style={{ textShadow: "0 1px 10px rgba(0,0,0,0.8)" }}
          >
            {stat.label}
          </div>
        </div>
      ))}
    </GlassCard>
  );
}
