// Tell your team in Slack or Discord what FoxPlug did with a release or push (its one-sentence run message).
// Zero dependencies. Settings come from the environment only:
//   MESSAGE      the action's output (steps.<id>.outputs.message)
//   WEBHOOK_URL  a Slack incoming-webhook URL or a Discord webhook URL (keep it in repository secrets)
//   REPO, RUN_URL  optional, shown after the message
// It sends only that sentence and the run link: no commits, no token, no environment.
import { fileURLToPath } from "node:url";

export function bodyFor(url, message, { repo = "", runUrl = "" } = {}) {
  const clean = String(message || "FoxPlug ran.").replace(/\s+/g, " ").trim().slice(0, 500);
  const tail = [repo && `(${repo})`, runUrl].filter(Boolean).join(" ");
  const text = `FoxPlug: ${clean}${tail ? " " + tail : ""}`;
  const host = new URL(url).hostname;
  return /(^|\.)discord(app)?\.com$/.test(host) ? { content: text, allowed_mentions: { parse: [] } } : { text };
}

export async function notify(env = process.env, fetchImpl = fetch) {
  if (!env.WEBHOOK_URL) throw new Error("Set WEBHOOK_URL (a repository secret).");
  const r = await fetchImpl(env.WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bodyFor(env.WEBHOOK_URL, env.MESSAGE, { repo: env.REPO, runUrl: env.RUN_URL })) });
  if (!r.ok) throw new Error(`The webhook answered HTTP ${r.status}`);
  return true;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  notify().then(() => console.log("Posted.")).catch((e) => { console.log(`::warning::${e.message}`); }); // a chat problem never fails your build
}
