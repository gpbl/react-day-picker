const github = require("@changesets/changelog-github").default;

module.exports = {
  async getReleaseLine(changeset, type, options) {
    // Changesets already joins entries with newlines. Keep indentation inside
    // the entry, but remove the GitHub formatter's surrounding blank lines.
    const line = (await github.getReleaseLine(changeset, type, options)).trim();
    const [first, ...details] = line.split("\n");
    const entry = first.replace(
      /^- (?:(\[#\d+\]\([^)]+\)) )?(?:\[`[^`]+`\]\([^)]+\) )?(?:Thanks (.+?)! )?- (.+)$/,
      (_, pull, authors, summary) =>
        `- ${summary.replace(/\.$/, "")}${pull ? ` ${pull}` : ""}${authors ? ` by ${authors}` : ""}`,
    );
    return [entry, ...details].join("\n");
  },

  async getDependencyReleaseLine(_changesets, dependencies) {
    return dependencies.length
      ? [
          "- Updated dependencies",
          ...dependencies.map(
            ({ name, newVersion }) => `  - ${name}@${newVersion}`,
          ),
        ].join("\n")
      : "";
  },
};
