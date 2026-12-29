const { execFileSync } = require("child_process");
const path = require("path");

const repo = path.resolve(__dirname, "..");
const branch = process.env.AUTO_COMMIT_BRANCH || "main";
const intervalMs = Number(process.env.AUTO_COMMIT_INTERVAL_SECONDS || 15) * 1000;
const quietMs = Number(process.env.AUTO_COMMIT_QUIET_SECONDS || 45) * 1000;
const pushEnabled = process.env.AUTO_COMMIT_PUSH !== "0";
const once = process.argv.includes("--once");

function git(args) {
  return execFileSync("git", args, {
    cwd: repo,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function dirty() {
  try {
    return git(["status", "--porcelain"]).trim();
  } catch (err) {
    throw new Error((err.stderr || err.message).trim());
  }
}

function log(message) {
  console.log(`[auto-commit ${new Date().toISOString()}] ${message}`);
}

async function main() {
  log(`watching ${repo} on ${branch}${once ? " (once)" : ""}`);

  let dirtySince = null;
  let pendingPush = false;

  for (;;) {
    try {
      const changes = dirty();

      if (changes) {
        if (dirtySince === null) dirtySince = Date.now();

        if (Date.now() - dirtySince >= quietMs) {
          git(["add", "-A"]);

          try {
            git([
              "commit",
              "-m",
              `chore: auto-commit ${new Date().toISOString().slice(0, 19).replace("T", " ")}`,
            ]);
            log("committed");
          } catch (err) {
            const output = `${err.stdout || ""}${err.stderr || ""}`.trim();
            if (!/nothing to commit/i.test(output)) throw err;
            log("nothing to commit");
          }

          pendingPush = pushEnabled;
          dirtySince = null;
        }
      } else if (pendingPush) {
        try {
          git(["push", "origin", branch]);
          log(`pushed to origin/${branch}`);
          pendingPush = false;
        } catch (err) {
          log(`push failed: ${(err.stderr || err.message).trim()}`);
        }
      }
    } catch (err) {
      log(`error: ${(err.stderr || err.message).trim()}`);
    }

    if (once) break;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  if (once && pendingPush && pushEnabled) {
    try {
      git(["push", "origin", branch]);
      log(`pushed to origin/${branch}`);
    } catch (err) {
      log(`push failed: ${(err.stderr || err.message).trim()}`);
      process.exitCode = 1;
    }
  }
}

main().catch((err) => {
  log(`fatal: ${err.message}`);
  process.exitCode = 1;
});