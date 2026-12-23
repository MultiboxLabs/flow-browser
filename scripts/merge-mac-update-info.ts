/**
 * Merges the `latest-mac.yml` files of the Apple silicon and Intel builds into one.
 *
 * Each build runs on its own machine and only lists its own files. They're uploaded to the release
 * under the same name, so the last build to finish would leave the other kind of Mac without an update.
 *
 * Usage: bun run scripts/merge-mac-update-info.ts <output> <input> <input>
 */

/// Imports ///
import * as fs from "fs";
import * as yaml from "js-yaml";

/// Types ///
interface UpdateFile {
  url: string;
  sha512: string;
  size?: number;
}

interface UpdateInfo {
  version: string;
  files: UpdateFile[];
  minimumSystemVersion?: string;
  [key: string]: unknown;
}

/// Utilities ///
function readUpdateInfo(path: string): UpdateInfo {
  // The JSON schema keeps dates as strings, as electron-updater expects them
  const info = yaml.load(fs.readFileSync(path, "utf8"), { schema: yaml.JSON_SCHEMA }) as UpdateInfo;
  if (!info?.version || !info.files?.length) {
    throw new Error(`${path} isn't a valid update info file`);
  }
  return info;
}

function isArm64File(file: UpdateFile) {
  // The same check as electron-updater's
  return file.url.includes("arm64");
}

function mergeUpdateInfo(infos: UpdateInfo[]): UpdateInfo {
  const [first, ...others] = infos;
  for (const key of ["version", "minimumSystemVersion"] as const) {
    if (others.some((info) => info[key] !== first[key])) {
      throw new Error(`The builds have different values for ${key}: ${infos.map((info) => info[key]).join(", ")}`);
    }
  }

  const files = infos.flatMap((info) => info.files);
  const zips = files.filter((file) => file.url.endsWith(".zip"));
  if (zips.filter(isArm64File).length !== 1 || zips.filter((file) => !isArm64File(file)).length !== 1) {
    throw new Error(`Expected one zip for each architecture, got: ${zips.map((file) => file.url).join(", ")}`);
  }

  return { ...first, files };
}

/// Main ///
function main() {
  const [output, ...inputs] = process.argv.slice(2);
  if (!output || inputs.length !== 2) {
    throw new Error("Usage: bun run scripts/merge-mac-update-info.ts <output> <input> <input>");
  }

  const merged = mergeUpdateInfo(inputs.map(readUpdateInfo));
  fs.writeFileSync(output, yaml.dump(merged, { lineWidth: -1 }));
  console.log(`Merged the macOS update info for v${merged.version}:`);
  console.log(merged.files.map((file) => `  ${file.url}`).join("\n"));
}

main();
