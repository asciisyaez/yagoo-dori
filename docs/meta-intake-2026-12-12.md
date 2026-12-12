# Snowbound catalogue intake recheck — 2026-12-12 UTC

Outcome: **BLOCKED**; candidate evidence only. Latest verified public Pages/Green baseline is `16200508a5d9b24526e6e833d264cb3436d425f3`. The isolated candidate `44eec4502ea02dabbab0ba5957996e181c81b662` stages earlier source pins/mechanics, but is not a reviewed, current catalogue.

- The existing candidate has 159 card art manifest entries and passes its existing 159-card coverage check.
- Against English source head `bdab97d063de4a9f3d2824c6e15c97d21c1202b9`, the candidate's exact `validateManifestCoverage` function rejects the 161 eligible cards: `Expected 161 asset manifest records, found 159`. The missing records are Lamy `card-00030-5-uniq-0125-00` and Koyori `card-00037-5-uniq-0124-00`. Verify these with the Japanese head `a427c082621e955673b04d54dfec558d0f5b5702`.
- The full `node scripts/sync-public-data.mjs --skip-art --retrieved-at=2026-12-12` command could not start on the diagnostic runner: `ERR_MODULE_NOT_FOUND` for `sharp`; the package registry was unavailable in that environment. The isolated validator replay above is not a full import run.
- Next: carry the candidate onto fresh Green without discarding the current branch; use the record-specific verified-art intake with exact pinned sources. Confirm matched originals, dimensions, crop, hashes and provenance for both cards and validate their skills and outfits. Do not use placeholders, accept a reduced roster, or run the skip-art lane before manifest coverage exists. Execute the normal full verification chain before publication.
- Kobo's notice is already live. Upstream difficulty counts for `m0410` do not provide note timings; keep the scoring corpus and current chart availability unchanged unless independently verified.

Independently, a report-only deterministic watcher would compare catalogue pins at the last successful Pages deploy, not simply Green tip. Keep any watcher implementation separate from this candidate and preserve all release gates.
