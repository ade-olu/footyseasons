// Runs Vitest from the folder's path with an uppercase drive letter: started
// from c:\ on Windows (as VS Code's terminal opens it), Vitest loads twice
// and every test file fails with "failed to find the current suite"
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const { status } = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", ...process.argv.slice(2)],
  { cwd, stdio: "inherit" },
);
process.exit(status ?? 1);
