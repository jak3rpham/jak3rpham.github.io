// node scripts/build-queue.mjs   next build, one at a time across every worktree of this repo
import { execSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const lock = resolve(execSync("git rev-parse --git-common-dir").toString().trim(), "build-queue.lock");
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };
const take = () => { try { mkdirSync(lock); writeFileSync(`${lock}/pid`, String(process.pid)); return true; } catch (e) { if (e.code !== "EEXIST") throw e; return false; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
let blank = 0;
while (!take()) {
  let pid = 0;
  try { pid = +readFileSync(`${lock}/pid`, "utf8"); } catch {}
  blank = pid ? 0 : blank + 1;
  if ((pid && !alive(pid)) || blank > 4) rmSync(lock, { recursive: true, force: true });
  else { console.log("waiting for another build", pid); await wait(4000); }
}
const free = () => { try { if (+readFileSync(`${lock}/pid`, "utf8") === process.pid) rmSync(lock, { recursive: true, force: true }); } catch {} };
process.on("exit", free);
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
let code = 1;
for (let i = 1; i <= 3 && code; i++) {
  code = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit", timeout: 170000 }).status ?? 1;
  console.log(code ? `build try ${i} failed` : `build ok, try ${i}`);
}
process.exit(code);
