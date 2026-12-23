import { useCallback, useEffect, useState } from "react";

/**
 * - `checking`: waiting to hear whether the notice was dismissed before
 * - `visible`: the notice is showing
 * - `opened-link`: closed in this window to show a page opened from it
 * - `hidden`: dismissed, or not shown in this kind of window or on this platform
 */
type UnsupportedNoticeStatus = "checking" | "visible" | "opened-link" | "hidden";

/**
 * Controls the notice that Flow is unsupported. Every new window shows it until the user
 * dismisses it, which closes it in all windows for good.
 */
export function useUnsupportedNotice(enabled: boolean) {
  const [status, setStatus] = useState<UnsupportedNoticeStatus>(enabled ? "checking" : "hidden");

  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = flow.app.onUnsupportedNoticeDismissed(() => setStatus("hidden"));
    flow.app
      .shouldShowUnsupportedNotice()
      .then((shouldShow) => setStatus(shouldShow ? "visible" : "hidden"))
      .catch((error) => {
        console.error("Failed to check the unsupported notice:", error);
        setStatus("hidden");
      });
    return unsubscribe;
  }, [enabled]);

  const dismiss = useCallback(() => {
    setStatus("hidden");
    flow.app.dismissUnsupportedNotice();
  }, []);

  // Not a dismissal: new windows still show the notice
  const openLink = useCallback((url: string) => {
    setStatus("opened-link");
    flow.tabs.newTab(url, true);
  }, []);

  return { status, dismiss, openLink };
}
