const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

function respond(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

let event = {};
try {
  event = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
} catch {
  respond({});
  process.exit(0);
}

if (event.status !== "completed") {
  respond({});
  process.exit(0);
}

const check = spawnSync("npm", ["run", "check"], {
  cwd: process.cwd(),
  encoding: "utf8",
  env: { ...process.env, CI: "1" },
  timeout: 150_000,
});

if (check.status === 0) {
  respond({});
  process.exit(0);
}

const output = `${check.stdout ?? ""}\n${check.stderr ?? ""}`
  .trim()
  .slice(-2_500);

respond({
  followup_message: [
    "Автоматическая проверка проекта не прошла.",
    "Исправь ошибки typecheck/tests, повторно запусти `npm run check` и только затем заверши задачу.",
    output ? `Последний вывод:\n${output}` : "Команда завершилась без вывода.",
  ].join("\n\n"),
});
