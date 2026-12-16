import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const source = fs.readFileSync(new URL('../law-questions.txt', import.meta.url), 'utf8');
const parser = new QuestionParser();
const questions = parser.parseQuestions(source);
const parts = parser.organizeParts();

assert.equal(questions.length, 102, 'В правовом разделе должно быть 102 вопроса');
assert.equal(parts.length, 4, 'Должно быть 4 раздела');
assert.deepEqual(parts.map(part => part.questions.length), [26, 26, 25, 25]);

for (const q of questions) {
  assert.ok(q.text, 'Пустая формулировка: ' + q.id);
  assert.ok(q.correctAnswer, 'Нет правильного ответа: ' + q.id);
  assert.equal(q.variants.length, 5, 'Должно быть 5 вариантов: ' + q.id);
  assert.ok(q.variants.includes(q.correctAnswer), 'Правильный ответ отсутствует среди вариантов: ' + q.id);
}

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../scripts/app.js', import.meta.url), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'В HTML обнаружены повторяющиеся id');
const requiredIds = [...app.matchAll(/\$\('#([^']+)'/g)].map(match => match[1]);
for (const elementId of requiredIds) {
  assert.ok(ids.includes(elementId), 'Нет элемента #' + elementId + ' в index.html');
}

console.log('PASS: 102 правовых вопроса; 4 раздела; по 5 вариантов; HTML IDs и app.js selectors согласованы.');
