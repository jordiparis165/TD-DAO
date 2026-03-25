import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

let normalizedEnv;

function normalizeKey(rawKey) {
  return rawKey
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function loadNormalizedEnv(baseDir = process.cwd()) {
  if (normalizedEnv) {
    return normalizedEnv;
  }

  const envPath = path.join(baseDir, ".env");
  dotenv.config({ path: envPath });

  normalizedEnv = { ...process.env };

  if (!fs.existsSync(envPath)) {
    return normalizedEnv;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    const rawKey = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    const normalizedKey = normalizeKey(rawKey);
    if (!normalizedKey) {
      continue;
    }

    if (!normalizedEnv[normalizedKey]) {
      normalizedEnv[normalizedKey] = value;
      process.env[normalizedKey] = value;
    }
  }

  return normalizedEnv;
}

export function getEnv(key, fallback = "") {
  const env = loadNormalizedEnv();
  return env[key] ?? fallback;
}
