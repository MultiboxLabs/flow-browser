import { sendMessageToListeners } from "@/ipc/listeners-manager";
import { hasDismissedUnsupportedNotice, setUnsupportedNoticeDismissed } from "@/saving/unsupported-notice";
import { ipcMain } from "electron";

/** The platforms that show the notice: the ones Wren is available on */
const NOTICE_PLATFORMS: NodeJS.Platform[] = ["darwin", "win32"];

ipcMain.handle("unsupported-notice:should-show", async () => {
  if (!NOTICE_PLATFORMS.includes(process.platform)) return false;
  return !(await hasDismissedUnsupportedNotice());
});

ipcMain.handle("unsupported-notice:dismiss", async () => {
  await setUnsupportedNoticeDismissed();
  sendMessageToListeners("unsupported-notice:on-dismissed");
});
