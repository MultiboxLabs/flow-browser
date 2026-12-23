import { type CSSProperties } from "react";
import { MotionConfig, motion } from "motion/react";
import { PortalComponent } from "@/components/portal/portal";
import { cn } from "@/lib/utils";

const WREN_URL = "https://wrenbrowser.com";
const DISCORD_URL = "https://discord.gg/aQtrPswq2U";

// Wren's colors and sky, as on wrenbrowser.com. They stay the same in light and dark mode.
const WREN_THEME = {
  "--wren-ink": "#16171c",
  "--wren-accent": "#4f55d6",
  "--wren-sky": "#7a81ff",
  background: `linear-gradient(to bottom in oklab, ${[
    "color-mix(in oklab, var(--wren-sky) 64%, white) 0%",
    "color-mix(in oklab, var(--wren-sky) 42%, white) 24%",
    "color-mix(in oklab, var(--wren-sky) 22%, white) 48%",
    "color-mix(in oklab, var(--wren-sky) 10%, #fff6f5) 74%",
    "white 100%"
  ].join(", ")})`
} as CSSProperties;

const BUTTON_VARIANTS = {
  primary:
    "h-12 rounded-xl px-6 text-base bg-(--wren-ink) text-white shadow-lg shadow-(color:--wren-accent)/30 hover:bg-black",
  secondary: "h-12 rounded-xl px-6 text-base bg-white ring-1 ring-(--wren-ink)/10 hover:bg-neutral-100",
  quiet: "h-8 rounded-lg px-3.5 text-sm bg-(--wren-ink)/8 text-(--wren-ink)/80 hover:bg-(--wren-ink)/14"
};

interface NoticeButtonProps {
  variant: keyof typeof BUTTON_VARIANTS;
  onClick: () => void;
  children: React.ReactNode;
}

function NoticeButton({ variant, onClick, children }: NoticeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-medium outline-none",
        "transition-[background-color,transform] duration-150 active:scale-[0.97]",
        "focus-visible:ring-3 focus-visible:ring-(--wren-accent)/50",
        BUTTON_VARIANTS[variant]
      )}
    >
      {children}
    </button>
  );
}

interface UnsupportedNoticeProps {
  onOpenLink: (url: string) => void;
  onDismiss: () => void;
}

function UnsupportedNoticeDialog({ onOpenLink, onDismiss }: UnsupportedNoticeProps) {
  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-labelledby="unsupported-notice-title"
      className={cn(
        "relative flex max-h-full w-full max-w-3xl flex-col items-center overflow-hidden rounded-3xl px-8 pt-9",
        "text-center text-(--wren-ink) shadow-2xl shadow-black/50 ring-1 ring-white/40"
      )}
      style={WREN_THEME}
      initial={{ scale: 0.95, y: 12 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src="/assets/wren/cloud-tall.webp" alt="" className="pointer-events-none absolute top-8 -left-20 w-60" />
      <img src="/assets/wren/cloud-long.webp" alt="" className="pointer-events-none absolute top-20 -right-24 w-72" />

      {/* Short windows leave out the icon and screenshot, so that the buttons always fit */}
      <div className="relative flex shrink-0 flex-col items-center">
        <img
          src="/assets/wren/icon.png"
          alt=""
          draggable={false}
          className="hidden size-18 [@media(min-height:520px)]:block"
        />
        <h1 id="unsupported-notice-title" className="mt-3 text-5xl font-semibold tracking-[-0.03em]">
          Flow is now Wren
        </h1>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-balance text-(--wren-ink)/75">
          Flow Browser is no longer supported. Wren is the browser we always wanted Flow to be, rewritten from the
          ground up and able to run every Chrome extension.
        </p>
        <div className="mt-5 flex gap-3">
          <NoticeButton variant="primary" onClick={() => onOpenLink(WREN_URL)}>
            Download Wren
          </NoticeButton>
          <NoticeButton variant="secondary" onClick={() => onOpenLink(DISCORD_URL)}>
            Join the Discord
          </NoticeButton>
        </div>
        <p className="mt-3 mb-3 text-sm text-(--wren-ink)/70">Free and in beta</p>
        <NoticeButton variant="quiet" onClick={onDismiss}>
          Keep using Flow
        </NoticeButton>
      </div>

      {/* Only the top of the screenshot shows, cut off by the dialog's edge */}
      <div className="relative mt-6 h-0 w-full max-w-2xl [@media(min-height:640px)]:h-52">
        <img src="/assets/wren/screenshot.webp" alt="Wren Browser" draggable={false} className="w-full" />
      </div>
    </motion.div>
  );
}

/**
 * Tells the user that Flow is unsupported and has been replaced by Wren. It covers the whole window
 * and can only be closed with its buttons. See `useUnsupportedNotice` for when it shows.
 */
export function UnsupportedNotice(props: UnsupportedNoticeProps) {
  return (
    <PortalComponent autoFocus layerType="appNotice" className="fixed inset-0">
      <MotionConfig reducedMotion="user">
        <motion.div
          className="flex size-full select-none items-center justify-center bg-black/50 p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <UnsupportedNoticeDialog {...props} />
        </motion.div>
      </MotionConfig>
    </PortalComponent>
  );
}
