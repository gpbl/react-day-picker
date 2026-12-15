// Both the Changesets hook and release recovery read GitHub-formatted bullets.
// Already compact entries pass through unchanged.
module.exports = function formatReleaseLine(line) {
  return line.replace(
    /^- (?:(\[#\d+\]\([^)]+\)) )?(?:\[`[^`]+`\]\([^)]+\) )?(?:Thanks (.+?)! )?- (.+)$/,
    (_, pull, authors, summary) =>
      `- ${summary.replace(/\.$/, "")}${pull ? ` ${pull}` : ""}${authors ? ` by ${authors}` : ""}`,
  );
};
