import { readFileSync } from "node:fs";
import { publishablePackageDirs, readPackageInfo } from "./publish-packages";

const repoRoot = new URL("../", import.meta.url);

function extractChangelogVersionSection(
  changelog: string,
  packageVersion: string,
) {
  const lines = changelog.split(/\r?\n/);
  const startIndex = lines.findIndex(
    (line) => line.trim() === `## ${packageVersion}`,
  );

  if (startIndex === -1) {
    return null;
  }

  let endIndex = lines.length;
  for (let lineIndex = startIndex + 1; lineIndex < lines.length; lineIndex++) {
    if (lines[lineIndex]?.startsWith("## ")) {
      endIndex = lineIndex;
      break;
    }
  }

  return {
    content: lines.slice(startIndex + 1, endIndex).join("\n"),
    previous: lines[endIndex]?.match(/^## v?(\d+\.\d+\.\d+[\w.-]*)$/)?.[1],
  };
}

function extractMeaningfulReleaseNotes(section: string): string[] {
  const lines = section.split(/\r?\n/);
  const noteBlocks: string[] = [];

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    if (!line?.startsWith("- ")) {
      continue;
    }

    const block = [line];
    while (lineIndex + 1 < lines.length) {
      const nextLine = lines[lineIndex + 1];
      if (
        nextLine?.startsWith("- ") ||
        nextLine?.startsWith("## ") ||
        nextLine?.startsWith("### ") ||
        (nextLine?.trim() !== "" &&
          !nextLine.startsWith(" ") &&
          !nextLine.startsWith("\t"))
      ) {
        break;
      }
      block.push(nextLine ?? "");
      lineIndex += 1;
    }

    if (block[0].startsWith("- Updated dependencies")) {
      continue;
    }

    while (block.length > 0 && block[block.length - 1]?.trim() === "") {
      block.pop();
    }

    // Older releases used the stock GitHub format. Keep recovery compatible.
    block[0] = block[0].replace(
      /^- (?:\[#\d+\]\([^)]+\)\s+)?(?:\[[`][^`]+[`]\]\([^)]+\)\s+)?(?:Thanks (?<users>.+?)!\s+)?-\s+(?<summary>.+)$/,
      (_, users: string | undefined, summary: string) => {
        const pullMatch = block[0].match(/\[#\d+\]\([^)]+\)/);
        const pull = pullMatch?.[0] ?? "";
        return `- ${summary}${pull ? ` ${pull}` : ""}${users ? ` by ${users}` : ""}`;
      },
    );

    noteBlocks.push(block.join("\n"));
  }

  return noteBlocks;
}

export function buildReleaseBody(
  packageVersion: string,
  target = `v${packageVersion}`,
): string {
  const notes = new Set<string>();
  let previous: string | undefined;
  for (const dir of publishablePackageDirs) {
    if (readPackageInfo(dir).version !== packageVersion) continue;
    const changelog = readFileSync(
      new URL(`${dir}/CHANGELOG.md`, repoRoot),
      "utf8",
    );
    const section = extractChangelogVersionSection(changelog, packageVersion);
    if (!section) continue;

    // The packages are versioned together. Keep distinct notes from the same PR.
    previous ??= section.previous;
    for (const note of extractMeaningfulReleaseNotes(section.content)) {
      notes.add(note);
    }
  }

  if (!notes.size) return `Published package updates for ${packageVersion}.`;

  const body = ["## What's Changed", "", ...notes];
  if (previous) {
    const range = `v${previous}...${target}`;
    body.push(
      "",
      `**Full changelog** [${range}](https://github.com/gpbl/react-day-picker/compare/${range})`,
    );
  }
  return body.join("\n");
}

export function buildReleasePullRequestBody(): string {
  const { version } = readPackageInfo("packages/react-day-picker");
  return [
    `Merging this PR publishes v${version} to npm and creates the GitHub Release.`,
    "",
    buildReleaseBody(version, "main"),
  ].join("\n");
}
