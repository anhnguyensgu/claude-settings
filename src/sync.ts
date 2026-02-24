import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { execSync } from "node:child_process";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const SYNC_DIRS = ["agents", "commands", "skills"] as const;

type FileStatus = "new" | "changed" | "unchanged";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const diffMode = args.has("--diff");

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

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { recursive: true })) {
    const rel = String(entry);
    if (statSync(join(dir, rel)).isFile()) files.push(rel);
  }
  return files;
}

function classifyFile(srcPath: string, destPath: string): FileStatus {
  if (!existsSync(destPath)) return "new";
  const srcContent = readFileSync(srcPath, "utf-8");
  const destContent = readFileSync(destPath, "utf-8");
  return srcContent === destContent ? "unchanged" : "changed";
}

function showDiff(srcPath: string, destPath: string): void {
  if (!existsSync(destPath)) {
    console.log(`    (new file)`);
    return;
  }
  try {
    execSync(`diff -u "${destPath}" "${srcPath}"`, { stdio: "pipe" });
  } catch (e: unknown) {
    const err = e as { stdout?: Buffer };
    if (err.stdout) {
      const lines = err.stdout.toString().split("\n").slice(2); // skip --- / +++ headers
      for (const line of lines) {
        if (line.startsWith("+")) console.log(`    \x1b[32m${line}\x1b[0m`);
        else if (line.startsWith("-")) console.log(`    \x1b[31m${line}\x1b[0m`);
        else if (line.startsWith("@@")) console.log(`    \x1b[36m${line}\x1b[0m`);
      }
    }
  }
}

function sync(): void {
  const src = getSourceDir();
  const dest = getGlobalDir();

  if (dryRun) console.log("[dry-run] no files will be written\n");
  if (diffMode) console.log("[diff] showing changes\n");

  console.log(`source:  ${src}`);
  console.log(`target:  ${dest}\n`);

  const totals = { new: 0, changed: 0, unchanged: 0 };

  for (const subdir of SYNC_DIRS) {
    const srcDir = join(src, subdir);
    const destDir = join(dest, subdir);

    if (!existsSync(srcDir)) {
      console.log(`  skip  ${subdir}/  (not in source)`);
      continue;
    }

    const files = listFiles(srcDir);

    for (const rel of files) {
      const srcPath = join(srcDir, rel);
      const destPath = join(destDir, rel);
      const status = classifyFile(srcPath, destPath);
      totals[status]++;

      if (status === "unchanged") continue;

      console.log(`  ${status === "new" ? "+ new" : "~ mod"}  ${subdir}/${rel}`);

      if (diffMode) showDiff(srcPath, destPath);
    }

    if (!dryRun && !diffMode) {
      cpSync(srcDir, destDir, { recursive: true, force: true });
    }
  }

  const total = totals.new + totals.changed + totals.unchanged;
  console.log(
    `\n${total} files: ${totals.new} new, ${totals.changed} changed, ${totals.unchanged} unchanged`
  );

  if (diffMode) {
    console.log("\nrun `bun run sync` to apply changes");
  } else if (dryRun) {
    console.log("\nrun `bun run sync` to apply changes");
  } else {
    console.log("done");
  }
}

sync();
