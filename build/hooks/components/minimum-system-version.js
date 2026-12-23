/**
 * The oldest macOS that Electron runs on, as a Darwin kernel version (22.0.0 is macOS 13.0).
 * electron-updater compares it to `os.release()`, which is the kernel version and not the macOS version.
 * Update it when a new Electron version drops support for a macOS version.
 */
const MINIMUM_DARWIN_VERSION = "22.0.0";

/**
 * Adds the minimum system version to `latest-mac.yml`, so that installed copies on an older macOS
 * aren't updated to a version that can't open.
 *
 * electron-builder copies `releaseInfo` into that file, but its config schema rejects
 * `minimumSystemVersion`, so it has to be set here, after the config is validated.
 * @type {(context: import("../types.js").PackContext) => void}
 */
export function setMinimumSystemVersion(context) {
  const options = context.packager.platformSpecificBuildOptions;
  options.releaseInfo = { ...options.releaseInfo, minimumSystemVersion: MINIMUM_DARWIN_VERSION };
}
