import { GlassButton } from "@/components/liquid-glass/glass-button";
import { NAV_TINT } from "@/components/glass-look";

export default function HeroGlassControls() {
  return (
    <div className="mt-[clamp(1.25rem,4svh,2.25rem)] flex flex-wrap items-center justify-start gap-3.5">
      <GlassButton
        asChild
        size="lg"
        tint={NAV_TINT}
        tempo="quick"
        className="text-[#f5f5f5]"
      >
        <a href="#contact">
          <span>Start your launchpad</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </a>
      </GlassButton>

      <GlassButton asChild size="lg" tint={NAV_TINT} tempo="quick" className="text-[#f5f5f5]">
        <a href="#projects">Browse 15 builds</a>
      </GlassButton>
    </div>
  );
}
