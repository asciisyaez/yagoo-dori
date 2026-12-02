import { execFile } from "node:child_process";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const repos = {
  production: "https://github.com/asciisyaez/yagoo-dori.git",
  english: "https://github.com/HolodoriDB/holodori-db-eng-diff.git",
  japanese: "https://github.com/HolodoriDB/holodori-db-jpn-diff.git",
};
const sha = /^[a-f0-9]{40}$/;
const defaultGit = async (args) => (await run("git", args, {
  timeout: 20_000, maxBuffer: 16 * 1024 * 1024,
  env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
})).stdout;

function parseRef(output, name) {
  const fields = output.trim().split(/\s+/);
  if (fields.length !== 2 || !sha.test(fields[0]) || fields[1] !== name) {
    throw new Error(`Missing or malformed ${name}`);
  }
  return fields[0];
}

export async function checkPatchSources(git = defaultGit, checkedAt = new Date().toISOString()) {
  const result = { checkedAt, production: null, catalog: [], outcome: "SOURCE_UNAVAILABLE", errors: [] };
  const remoteRef = (url, name) => git(["ls-remote", "--exit-code", url, name]).then(text => parseRef(text, name));
  const [green, ...upstreams] = await Promise.allSettled([
    remoteRef(repos.production, "refs/heads/Green"),
    remoteRef(repos.english, "HEAD"),
    remoteRef(repos.japanese, "HEAD"),
  ]);
  result.production = green.status === "fulfilled" ? green.value : null;
  const names = ["english", "japanese"];
  result.catalog = upstreams.map((head, i) => ({
    source: names[i], head: head.status === "fulfilled" ? head.value : null, pinned: null,
  }));
  if (!result.production) result.errors.push("Cannot resolve the public Green ref.");
  for (const entry of result.catalog) {
    if (!entry.head) result.errors.push(`Cannot resolve the public ${entry.source} source HEAD.`);
  }
  if (result.errors.length) return result;

  let snapshots;
  try {
    snapshots = JSON.parse(await git([
      "show", `${result.production}:data/generated/holodori-public.json`,
    ])).sourceSnapshots;
  } catch {
    result.errors.push("Cannot read the catalog at remote Green. Fetch origin Green and retry.");
    result.outcome = "BASELINE_UNAVAILABLE";
    return result;
  }
  for (const entry of result.catalog) {
    const url = repos[entry.source].replace(/\.git$/, "");
    const snapshot = snapshots?.[entry.source];
    const pin = snapshot?.repository === url ? snapshot.commit : null;
    if (typeof pin !== "string" || !sha.test(pin)) {
      result.errors.push(`Missing or invalid ${entry.source} catalog pin on Green.`);
    } else {
      entry.pinned = pin;
    }
  }
  result.outcome = result.errors.length ? "BASELINE_UNAVAILABLE"
    : result.catalog.some(entry => entry.head !== entry.pinned) ? "UPSTREAM_CHANGED" : "UPSTREAM_MATCHES";
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await checkPatchSources();
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 2;
}
