import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const REPO = "C:\\Users\\tobia\\.gemini\\antigravity\\scratch\\peribhm.github.io";

function sha384Sri(filePath) {
  const buf = fs.readFileSync(filePath);
  return "sha384-" + crypto.createHash("sha384").update(buf).digest("base64");
}

function sha256Hex(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === ".github" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else results.push(full);
  }
  return results;
}

// 1. Compute SHA-384 SRI for all CSS/JS files in assets/
const sriMap = new Map();
for (const name of fs.readdirSync(path.join(REPO, "assets"))) {
  if (name.endsWith(".css") || name.endsWith(".js")) {
    sriMap.set(name, sha384Sri(path.join(REPO, "assets", name)));
  }
}

// 2. Update all HTML files' integrity="sha384-..." attributes
const allFiles = walk(REPO);
let htmlUpdated = 0;
for (const fp of allFiles) {
  if (!fp.endsWith(".html")) continue;
  let content = fs.readFileSync(fp, "utf8");
  let changed = false;
  for (const [assetName, newSri] of sriMap.entries()) {
    const escaped = assetName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`((?:href|src)="[^"]*assets/${escaped}"[^>]*integrity=")sha384-[^"]+(")`, "g");
    const next = content.replace(re, `$1${newSri}$2`);
    if (next !== content) {
      content = next;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(fp, content, "utf8");
    htmlUpdated++;
  }
}

// 3. Rebuild security/integrity-manifest.sha256
const manifestPath = path.join(REPO, "security", "integrity-manifest.sha256");
const prevLines = fs.readFileSync(manifestPath, "utf8").split(/\r?\n/).filter(Boolean);
const trackedSet = new Set(prevLines.map((l) => l.split(/\s+/).slice(1).join(" ")));

// Add all new audio & marcel webp assets
for (const sub of ["assets/audio/tours", "assets/marcel"]) {
  const dir = path.join(REPO, sub);
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      trackedSet.add(`${sub}/${f}`);
    }
  }
}

const sortedRel = Array.from(trackedSet)
  .filter((rel) => fs.existsSync(path.join(REPO, rel)))
  .sort();

const manifestOut = sortedRel.map((rel) => `${sha256Hex(path.join(REPO, rel))}  ${rel}`).join("\n") + "\n";
fs.writeFileSync(manifestPath, manifestOut, "utf8");

console.log(`Updated SRI in ${htmlUpdated} HTML files.`);
console.log(`Manifest regenerated with ${sortedRel.length} files.`);
console.log("style.css SRI:", sriMap.get("style.css"));
console.log("tour-data.js SRI:", sriMap.get("tour-data.js"));
console.log("tourapp.js SRI:", sriMap.get("tourapp.js"));
