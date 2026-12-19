import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TELEGRAM_HANDLE, TELEGRAM_URL } from "@/data/launchpads";

export default function ContactGlassIsland() {
  return (
    <section id="contact" className="mx-auto max-w-5xl px-5 py-24 sm:py-32">
      <GlassCard
        live
        blur={1}
        tint={0.28}
        className="overflow-hidden rounded-[28px]"
      >
        <div
          aria-hidden="true"
          className="relative z-10 h-px w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(242,168,84,0.6) 50%, transparent 100%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
          <div className="p-8 sm:p-12 lg:col-span-7">
            <h2 className="type-section text-[#fff8ee]">Build Your Launchpad</h2>
            <p className="type-subhead mt-4 max-w-lg text-[#c4c0ba]">
              Send your target network, liquidity model, and timeline on Telegram.
            </p>

            <dl className="mt-10 divide-y divide-white/10 border-t border-b border-white/10 text-sm">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a19c94]">
                  Networks
                </dt>
                <dd className="text-[#f4f4f5] sm:text-right">
                  Solana, Robinhood Chain, Ethereum, BNB Chain, Base, HyperEVM
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a19c94]">
                  Scope
                </dt>
                <dd className="text-[#f4f4f5] sm:text-right">
                  Contracts, indexer, web terminal, admin panel
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a19c94]">
                  Response
                </dt>
                <dd className="text-[#fde4ba] sm:text-right">
                  Direct reply at {TELEGRAM_HANDLE}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative flex flex-col justify-between border-t border-white/10 bg-white/[0.02] p-8 sm:p-12 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, #f2a854 0%, transparent 70%)",
              }}
            />

            <div className="relative z-10">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-[#f8c883]/25 bg-[#f2a854]/10">
                <img
                  src="/assets/icons/telegram.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="size-6"
                />
              </div>

              <p className="mt-6 font-display text-2xl font-semibold tracking-[-0.02em] text-[#fff8ee]">
                {TELEGRAM_HANDLE}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#c4c0ba]">
                Start a direct conversation to scope your launchpad or request a live walkthrough.
              </p>
            </div>

            <div className="relative z-10 mt-10">
              <GlassButton
                asChild
                size="lg"
                material="tinted"
                className="w-full bg-[#fde6be] text-[#090705]"
              >
                <a href={TELEGRAM_URL} target="_blank" rel="noopener">
                  <img
                    src="/assets/icons/telegram.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="size-4.5 shrink-0 brightness-0"
                  />
                  <span>Open Telegram</span>
                </a>
              </GlassButton>
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
}
