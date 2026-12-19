import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TELEGRAM_HANDLE, TELEGRAM_URL } from "@/data/launchpads";

export default function HeroGlassControls() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-start gap-3.5">
      <GlassButton
        asChild
        size="lg"
        material="tinted"
        tempo="quick"
        className="bg-[#fde6be] text-[#090705]"
      >
        <a href="#projects">View Projects</a>
      </GlassButton>

      <GlassButton
        asChild
        size="lg"
        tint={0.38}
        tempo="quick"
        className="text-[#fff8ee]"
      >
        <a href={TELEGRAM_URL} target="_blank" rel="noopener">
          <img
            src="/assets/icons/telegram.svg"
            alt=""
            width={16}
            height={16}
            className="size-4 shrink-0"
          />
          <span>Message {TELEGRAM_HANDLE}</span>
        </a>
      </GlassButton>
    </div>
  );
}
