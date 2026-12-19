import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TELEGRAM_HANDLE, TELEGRAM_URL } from "@/data/launchpads";
import { NAV_TINT } from "@/components/glass-look";

/** The footer's two calls to action, as liquid glass (the rest of the footer is static). */
export default function ContactCta() {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
      <GlassButton asChild size="lg" tint={NAV_TINT} className="text-[#f5f5f5]">
        <a href={TELEGRAM_URL} target="_blank" rel="noopener">
          <img src="/assets/icons/telegram.svg" alt="" width={18} height={18} className="size-4.5 shrink-0 brightness-0 invert" />
          <span>Message {TELEGRAM_HANDLE}</span>
        </a>
      </GlassButton>
      <GlassButton asChild size="lg" tint={NAV_TINT} className="text-[#f5f5f5]">
        <a href="#projects">Browse the builds</a>
      </GlassButton>
    </div>
  );
}
