const {readFileSync} = require("node:fs");
const {runInNewContext} = require("node:vm");
const assert = require("node:assert/strict");

const target = process.argv[2] ?? "calculator.html";
const html = readFileSync(target, "utf8");
const script = html.match(/<script id="calculation">([\s\S]*?)<\/script>/);
assert.ok(script, "В HTML нужен блок расчёта с id calculation");
const context = {};
runInNewContext(script[1], context, {timeout: 1000});

const cases = [
  ["100", "200", ["50,0","43,1","56,9"]],
  ["500", "1000", ["50,0","46,9","53,1"]],
  ["0", "20", ["0,0","0,0","16,1"]],
  ["20", "20", ["100,0","83,9","100,0"]],
  ["21", "20", "Число ответов «да»"],
  ["-1", "20", "Число ответов «да»"],
  ["0", "0", "больше нуля"],
  ["", "20", "Введите целые числа"],
  ["2.5", "20", "Введите целые числа"],
];

for (const [yes,total,expected] of cases) {
  const result = context.calculate(yes,total);
  if (Array.isArray(expected)) {
    assert.deepEqual([result.proportion,result.low,result.high].map(context.percent),expected,`${yes} из ${total}`);
  } else {
    assert.ok(result.error?.includes(expected),`${yes} из ${total}`);
  }
  console.log(`Прошёл: ${yes || "пусто"} из ${total}`);
}
console.log(`Всего прошло: ${cases.length}`);
