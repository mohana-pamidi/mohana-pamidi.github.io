import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Observer, Horizon } from "astronomy-engine";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [date, time, lat, lon] = process.argv.slice(2);

if (!date || !time || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) {
  console.error("Usage: node scripts/make-sky.mjs YYYY-MM-DD HH:MM lat lon");
  console.error("Example: node scripts/make-sky.mjs 2006-04-10 10:30 16.2367 80.6475");
  process.exit(1);
}

// Splits one CSV line, respecting quoted fields that contain commas
function parseCsvLine(line) {
  const out = [];
  let cur = "", inQuotes = false;
  for (const ch of line) {
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const when = new Date(`${date}T${time}:00Z`);
const observer = new Observer(Number(lat), Number(lon), 0);

const lines = fs.readFileSync(path.join(root, "hyg.csv"), "utf8")
  .split(/\r?\n/)
  .filter(Boolean);

const cols = parseCsvLine(lines[0]).map((c) => c.trim());
const iRa = cols.indexOf("ra");
const iDec = cols.indexOf("dec");
const iMag = cols.indexOf("mag");
console.log(`Columns found: ${cols.length}, ra=${iRa}, dec=${iDec}, mag=${iMag}`);

if (iRa < 0 || iDec < 0 || iMag < 0) {
  console.error("Could not find ra/dec/mag columns. Check the CSV header.");
  process.exit(1);
}

const stars = [];
let bright = 0;
for (const line of lines.slice(1)) {
  const f = parseCsvLine(line);
  const mag = parseFloat(f[iMag]);
  if (!(mag <= 6)) continue; // naked-eye limit
  bright++;
  const ra = parseFloat(f[iRa]);   // hours
  const dec = parseFloat(f[iDec]); // degrees
  if (!Number.isFinite(ra) || !Number.isFinite(dec)) continue;

  const { altitude, azimuth } = Horizon(when, observer, ra, dec, "normal");
  if (altitude > 0) stars.push({ alt: altitude, az: azimuth, mag });
}

console.log(`Stars with mag <= 6: ${bright}`);

const outDir = path.join(root, "public");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "sky.json"), JSON.stringify(stars));
console.log(`${stars.length} stars above the horizon, written to public/sky.json`);
