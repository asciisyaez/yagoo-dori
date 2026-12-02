import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPatchSources } from "../check-patch-sources.mjs";

const green = "a".repeat(40);
const english = "b".repeat(40);
const japanese = "c".repeat(40);
const stamp = "2026-12-02T17:00:00.000Z";
const upstream = locale => `https://github.com/HolodoriDB/holodori-db-${locale}-diff`;
const fixtures = {
  english: { repository: upstream("eng"), commit: english },
  japanese: { repository: upstream("jpn"), commit: japanese },
  art: { label: "unstructured fallback" },
};
function fake({ englishHead = english, japaneseHead = japanese, rows = fixtures, missingBaseline = false } = {}) {
  return async args => {
    if (args[0] === "show") {
      assert.equal(args[1], `${green}:data/generated/holodori-public.json`);
      if (missingBaseline) throw new Error("object unavailable");
      return JSON.stringify({ sourceSnapshots: rows });
    }
    assert.deepEqual(args.slice(0, 2), ["ls-remote", "--exit-code"]);
    if (args[2].endsWith("/yagoo-dori.git")) {
      assert.equal(args[3], "refs/heads/Green");
      return `${green}\t${args[3]}\n`;
    }
    const value = args[2] === upstream("eng") + ".git" ? englishHead : japaneseHead;
    return `${value}\tHEAD\n`;
  };
}
test("matches both sources against exact remote Green, never integration HEAD", async () => {
  const result = await checkPatchSources(fake(), stamp);
  assert.equal(result.outcome, "UPSTREAM_MATCHES");
  assert.equal(result.production, green);
  assert.equal(result.checkedAt, stamp);
  assert.equal(result.catalog[1].pinned, japanese);
});
test("detects a JP-only revision without treating it as approved data", async () => {
  const result = await checkPatchSources(fake({ japaneseHead: "d".repeat(40) }), stamp);
  assert.equal(result.outcome, "UPSTREAM_CHANGED");
  assert.equal(result.catalog[0].pinned, result.catalog[0].head);
  assert.notEqual(result.catalog[1].pinned, result.catalog[1].head);
});
test("a malformed source response is not a no-op", async () => {
  const result = await checkPatchSources(fake({ englishHead: "503" }), stamp);
  assert.equal(result.outcome, "SOURCE_UNAVAILABLE");
  assert.equal(result.catalog[0].head, null);
  assert.equal(result.catalog[1].head, japanese);
});
test("missing Green object and mismatched source pins are not a no-op", async () => {
  for (const options of [{ missingBaseline: true }, { rows: { ...fixtures, english: fixtures.japanese } }]) {
    const result = await checkPatchSources(fake(options), stamp);
    assert.equal(result.outcome, "BASELINE_UNAVAILABLE");
  }
});
