import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const raw = fs.readFileSync(new URL('../questions.txt', import.meta.url), 'utf8').replace(/^\uFEFF/, '');
const counts = ['question1', 'question2', 'question3'].map(tag => [...raw.matchAll(new RegExp('<' + tag + '>', 'gi'))].length);
const rightTags = [...raw.matchAll(/<variantright>/gi)].length;
const alternatives = [...raw.matchAll(/<variant>/gi)].length;

assert.deepEqual(counts, [100, 102, 99]);
assert.equal(rightTags, 301, 'Должен быть один маркер правильного ответа на вопрос');
assert.equal(alternatives, 1204, 'Должно быть четыре альтернативы на каждый вопрос');

const parser = new QuestionParser();
let total = 0;
for (let index = 0; index < counts.length; index++) {
  const questions = parser.parseQuestions(raw, 'question' + (index + 1), ['finance', 'law', 'economy'][index]);
  const parts = parser.organizeParts();
  assert.equal(questions.length, counts[index]);
  assert.equal(parts.length, 4);
  total += questions.length;
}
assert.equal(total, 301);

const app = fs.readFileSync(new URL('../scripts/app.js', import.meta.url), 'utf8');
assert.ok(app.includes('"pageTitle": "Quiz Lab — три предмета"'));
assert.ok(app.includes('"pageTitle": "Quiz Lab — үш пән"'));
assert.ok(app.includes('function changeSubject(subjectId)'));
assert.ok(app.includes('subjectSelector'));
assert.ok(app.includes('301'));
console.log('PASS: ҚАЗ/РУС интерфейсі; 100 + 102 + 99 сұрақ, дұрыс жауаптар мен балама нұсқалар тексерілді.');
