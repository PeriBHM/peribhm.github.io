import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const manifest = fs
  .readFileSync(path.join(repo, "security", "integrity-manifest.sha256"), "utf8")
  .trim()
  .split(/\r?\n/);

let shaErrors = 0;
for (const line of manifest) {
  const [expected, ...rest] = line.trim().split(/\s+/);
  const rel = rest.join(" ");
  const fp = path.join(repo, rel);
  if (!fs.existsSync(fp)) {
    console.error("MISSING:", rel);
    shaErrors++;
    continue;
  }
  const actual = crypto.createHash("sha256").update(fs.readFileSync(fp)).digest("hex");
  if (actual !== expected) {
    console.error("SHA MISMATCH:", rel);
    shaErrors++;
  }
}

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === ".github") continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const htmls = walk(repo);
let sriErrors = 0;
let videoTags = 0;
let inlineScripts = 0;
for (const fp of htmls) {
  const txt = fs.readFileSync(fp, "utf8");
  if (/<video\b/i.test(txt)) videoTags++;
  if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(txt)) inlineScripts++;
  const tags = txt.match(/<(?:link|script)\b[^>]+integrity="sha384-[^"]+"[^>]*>/g) || [];
  for (const tag of tags) {
    const srcM = tag.match(/(?:href|src)="([^"]+)"/);
    const sriM = tag.match(/integrity="(sha384-[^"]+)"/);
    if (!srcM || !sriM) continue;
    const cleanRef = srcM[1].split("?")[0].split("#")[0];
    const target = cleanRef.startsWith("/")
      ? path.resolve(repo, cleanRef.replace(/^\/+/, ""))
      : path.resolve(path.dirname(fp), cleanRef);
    const actualSri = "sha384-" + crypto.createHash("sha384").update(fs.readFileSync(target)).digest("base64");
    if (actualSri !== sriM[1]) {
      console.error("SRI MISMATCH:", fp, srcM[1]);
      sriErrors++;
    }
  }
}

console.log("CYBORG AUDIT:", {
  manifestFiles: manifest.length,
  shaErrors,
  htmlFiles: htmls.length,
  sriErrors,
  videoTags,
  inlineScripts,
});

if (shaErrors || sriErrors || videoTags || inlineScripts) process.exit(1);
