const changelog = require("../.changeset/changelog.cjs");
const githubLine = jest.fn();

jest.mock("@changesets/changelog-github", () => ({
  default: { getReleaseLine: (...args: unknown[]) => githubLine(...args) },
}));

describe("package changelog", () => {
  const pull = "[#3046](https://github.com/gpbl/react-day-picker/pull/3046)";
  const author = "[@JohanesPeterV](https://github.com/JohanesPeterV)";
  const commit =
    "[`abc123`](https://github.com/gpbl/react-day-picker/commit/abc123)";

  test.each([
    [`${pull} ${commit} Thanks ${author}! - `, ` ${pull} by ${author}`],
    [`${commit} Thanks ${author}! - `, ` by ${author}`],
    [`${pull} ${commit} - `, ` ${pull}`],
    [`${commit} - `, ""],
  ])("moves GitHub attribution after the summary for %s", async (prefix, suffix) => {
    githubLine.mockResolvedValueOnce(
      `\n\n- ${prefix}fix: keep \`Home\` in the focused week.\n\n  Details.\n`,
    );
    expect(await changelog.getReleaseLine({}, "patch", {})).toBe(
      `- fix: keep \`Home\` in the focused week${suffix}\n\n  Details.`,
    );
  });

  test("keeps dependency versions without commit hashes", async () => {
    expect(
      await changelog.getDependencyReleaseLine(
        [],
        [{ name: "@daypicker/react", newVersion: "10.0.3" }],
      ),
    ).toBe("- Updated dependencies\n  - @daypicker/react@10.0.3");
  });
});
