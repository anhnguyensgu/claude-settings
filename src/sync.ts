import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { execSync } from "node:child_process";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

type FileStatus = "new" | "changed" | "unchanged";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const diffMode = args.has("--diff");
const forceMode = args.has("--force");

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

function discoverDirs(dir: string): string[] {
  return readdirSync(dir)
    .filter((entry) => statSync(join(dir, entry)).isDirectory())
    .sort();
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
      const lines = err.stdout.toString().split("\n").slice(2);
      for (const line of lines) {
        if (line.startsWith("+")) console.log(`    \x1b[32m${line}\x1b[0m`);
        else if (line.startsWith("-")) console.log(`    \x1b[31m${line}\x1b[0m`);
        else if (line.startsWith("@@")) console.log(`    \x1b[36m${line}\x1b[0m`);
      }
    }
  }
}

async function confirm(message: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(`${message} [y/N] `, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase() === "y");
    });
  });
}

async function sync(): Promise<void> {
  const src = getSourceDir();
  const dest = getGlobalDir();
  const syncDirs = discoverDirs(src);

  if (dryRun) console.log("[dry-run] no files will be written\n");
  if (diffMode) console.log("[diff] showing changes\n");

  console.log(`source:  ${src}`);
  console.log(`target:  ${dest}`);
  console.log(`folders: ${syncDirs.join(", ")}\n`);

  const totals = { new: 0, changed: 0, unchanged: 0 };

  for (const subdir of syncDirs) {
    const srcDir = join(src, subdir);
    const destDir = join(dest, subdir);
    const files = listFiles(srcDir);
    const destExists = existsSync(destDir);

    // classify all files in this subdir
    const classified = files.map((rel) => {
      const status = classifyFile(join(srcDir, rel), join(destDir, rel));
      totals[status]++;
      return { rel, status };
    });

    const hasChanges = classified.some((f) => f.status !== "unchanged");

    // print file-level changes
    for (const { rel, status } of classified) {
      if (status === "unchanged") continue;
      console.log(`  ${status === "new" ? "+ new" : "~ mod"}  ${subdir}/${rel}`);
      if (diffMode) showDiff(join(srcDir, rel), join(destDir, rel));
    }

    if (!hasChanges) continue;
    if (dryRun || diffMode) continue;

    // prompt if destination already exists and has conflicts
    if (destExists && !forceMode) {
      const ok = await confirm(`  overwrite ${subdir}/? existing folder will be merged`);
      if (!ok) {
        console.log(`  skipped ${subdir}/\n`);
        continue;
      }
    }

    cpSync(srcDir, destDir, { recursive: true, force: true });
  }

  const total = totals.new + totals.changed + totals.unchanged;
  console.log(
    `\n${total} files: ${totals.new} new, ${totals.changed} changed, ${totals.unchanged} unchanged`
  );

  if (diffMode || dryRun) {
    console.log("\nrun `bun run sync` to apply changes");
  } else {
    console.log("done");
  }
}

sync();
