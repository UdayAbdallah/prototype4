// Tiny JSON store. Data is cached in memory and written to .data/<name>.json.
// If the disk is read-only (Vercel), writes are skipped and data lives in memory
// only, so it resets when the server restarts. Swap for a real database later.
import { promises as fs } from "fs";
import path from "path";

const globalCache = globalThis as unknown as { __crmStore?: Map<string, unknown[]> };
const memory = (globalCache.__crmStore ??= new Map<string, unknown[]>());
const dir = path.join(process.cwd(), ".data");
const fileFor = (name: string) => path.join(dir, `${name}.json`);

async function persist(name: string, data: unknown[]) {
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(fileFor(name), JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Read-only filesystem: keep going with the in-memory copy.
  }
}

export async function readAll<T>(name: string, seed: () => T[]): Promise<T[]> {
  const cached = memory.get(name);
  if (cached) return cached as T[];
  let data: T[];
  try {
    data = JSON.parse(await fs.readFile(fileFor(name), "utf8")) as T[];
  } catch {
    data = seed();
    await persist(name, data);
  }
  memory.set(name, data);
  return data;
}

export async function writeAll<T>(name: string, data: T[]): Promise<void> {
  memory.set(name, data);
  await persist(name, data);
}
