import { SettingsDataStore } from "@/saving/settings";

const DISMISSED_KEY = "unsupported_notice_dismissed";

export async function hasDismissedUnsupportedNotice() {
  const dismissed = await SettingsDataStore.get<boolean>(DISMISSED_KEY);
  return dismissed === true;
}

export async function setUnsupportedNoticeDismissed() {
  await SettingsDataStore.set(DISMISSED_KEY, true);
}
