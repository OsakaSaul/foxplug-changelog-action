import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import { bodyFor, notify } from "../notify-chat.mjs";

const serve = (h) => new Promise((r) => { const s = http.createServer(h); s.listen(0, "127.0.0.1", () => r(s)); });
const rd = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(b)); });

test("Slack and Discord bodies, Discord pings nobody, a hostile message stays one line of text", () => {
  const msg = 'Draft waiting.\n"quoted" @everyone <!channel> `x`';
  const s = bodyFor("https://hooks.slack.com/services/T/B/x", msg, { repo: "me/app", runUrl: "https://github.com/me/app/actions/runs/1" });
  assert.equal(typeof s.text, "string"); assert.ok(!s.text.includes("\n")); assert.match(s.text, /^FoxPlug: Draft waiting\./); assert.match(s.text, /\(me\/app\) https:\/\/github\.com\/me\/app\/actions\/runs\/1$/);
  const d = bodyFor("https://discord.com/api/webhooks/1/x", msg);
  assert.deepEqual(d.allowed_mentions, { parse: [] }); assert.ok(d.content.startsWith("FoxPlug: "));
});
test("a very long message is cut, an empty one still says something", () => {
  assert.ok(bodyFor("https://hooks.slack.com/x", "a".repeat(5000)).text.length < 560);
  assert.equal(bodyFor("https://hooks.slack.com/x", "").text, "FoxPlug: FoxPlug ran.");
});
test("it posts once to the webhook and sends nothing but the sentence and the run link", async () => {
  let got;
  const s = await serve(async (req, res) => { got = JSON.parse(await rd(req)); res.end("ok"); });
  await notify({ WEBHOOK_URL: `http://127.0.0.1:${s.address().port}/h`, MESSAGE: "A draft is waiting for you.", REPO: "me/app", RUN_URL: "https://x/run/1", FOXPLUG_TOKEN: "SECRET", GITHUB_TOKEN: "SECRET2" });
  assert.equal(got.text, "FoxPlug: A draft is waiting for you. (me/app) https://x/run/1");
  assert.ok(!JSON.stringify(got).includes("SECRET"));
  s.close();
});
test("no webhook or a dead webhook is a plain error", async () => {
  await assert.rejects(notify({}), /Set WEBHOOK_URL/);
  const s = await serve((req, res) => { res.statusCode = 500; res.end(); });
  await assert.rejects(notify({ WEBHOOK_URL: `http://127.0.0.1:${s.address().port}/h`, MESSAGE: "x" }), /HTTP 500/);
  s.close();
});
test("the workflow example passes the message through an environment variable, never straight into a shell line, and names no secret value", () => {
  const y = fs.readFileSync(new URL("../foxplug-then-chat.yml", import.meta.url), "utf8");
  assert.match(y, /MESSAGE: \$\{\{ steps\.foxplug\.outputs\.message \}\}/);
  assert.ok(!/run:.*\$\{\{ steps\./.test(y));
  assert.match(y, /secrets\.CHAT_WEBHOOK_URL/);
});
