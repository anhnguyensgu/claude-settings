import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const SYNC_DIRS = ["agents", "commands", "skills"] as const;

const dryRun = process.argv.includes("--dry-run");

function getSourceDir(): string {
  const dir = resolve(import.meta.dirname, "..", ".claude");
  if (!existsSync(dir)) {
    console.error(`Source .claude/ directory not found at ${dir}`);
    process.exit(1);
  }
  return dir;
}

function getGlobalDir(): string {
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
    if (statSync(join(dir, String(entry))).isFile()) count++;
  }
  return count;
}

function sync(): void {
  const src = getSourceDir();
  const dest = getGlobalDir();

  if (dryRun) console.log("[dry-run] no files will be written\n");

  console.log(`source:  ${src}`);
  console.log(`target:  ${dest}\n`);

  let totalFiles = 0;

  for (const subdir of SYNC_DIRS) {
    const srcDir = join(src, subdir);
    const destDir = join(dest, subdir);

    if (!existsSync(srcDir)) {
      console.log(`  skip  ${subdir}/  (not in source)`);
      continue;
    }

    const fileCount = countFiles(srcDir);

    if (!dryRun) {
      cpSync(srcDir, destDir, { recursive: true, force: true });
    }

    totalFiles += fileCount;
    console.log(`  sync  ${subdir}/  (${fileCount} files)`);
  }

  console.log(`\ndone — ${totalFiles} files synced to ${dest}`);
}

sync();
