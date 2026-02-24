import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const SYNC_DIRS = ["agents", "commands", "skills"] as const;

function getRepoClaude(): string {
  const dir = resolve(import.meta.dirname, "..", ".claude");
  if (!existsSync(dir)) {
    console.error(`Source .claude/ directory not found at ${dir}`);
    process.exit(1);
  }
  return dir;
}

function getGlobalClaude(): string {
  const dir = join(homedir(), ".claude");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const entry of readdirSync(dir, { recursive: true })) {
    const full = join(dir, String(entry));
    if (statSync(full).isFile()) count++;
  }
  return count;
}

function sync(): void {
  const src = getRepoClaude();
  const dest = getGlobalClaude();

  console.log(`Source: ${src}`);
  console.log(`Target: ${dest}`);
  console.log();

  let totalFiles = 0;

  for (const subdir of SYNC_DIRS) {
    const srcDir = join(src, subdir);
    const destDir = join(dest, subdir);

    if (!existsSync(srcDir)) {
      console.log(`  skip ${subdir}/ (not found in source)`);
      continue;
    }

    const fileCount = countFiles(srcDir);
    cpSync(srcDir, destDir, { recursive: true, force: true });
    totalFiles += fileCount;
    console.log(`  sync ${subdir}/ (${fileCount} files)`);
  }

  console.log();
  console.log(`Done — ${totalFiles} files synced to ${dest}`);
}

sync();
