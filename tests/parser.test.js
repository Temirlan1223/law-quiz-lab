import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const source = fs.readFileSync(new URL('../questions.txt', import.meta.url), 'utf8');
const parser = new QuestionParser();
const subjects = [
  { id: 'finance', tag: 'question1', count: 100, parts: [25, 25, 25, 25] },
  { id: 'law', tag: 'question2', count: 102, parts: [26, 26, 25, 25] },
  { id: 'economy', tag: 'question3', count: 99, parts: [25, 25, 25, 24] }
];

let total = 0;
for (const subject of subjects) {
  const questions = parser.parseQuestions(source, subject.tag, subject.id);
  const parts = parser.organizeParts();
  const validation = parser.validateStructure();

  assert.equal(questions.length, subject.count, subject.id + ': неверное число вопросов');
  assert.deepEqual(parts.map(part => part.questions.length), subject.parts, subject.id + ': неверное разбиение на части');
  assert.equal(validation.valid, true, validation.errors.join('; '));

  for (const question of questions) {
    assert.ok(question.text, 'Пустая формулировка: ' + question.id);
    assert.ok(question.correctAnswer, 'Нет правильного ответа: ' + question.id);
    assert.equal(question.variants.length, 5, 'Должно быть 5 вариантов: ' + question.id);
    assert.ok(question.variants.includes(question.correctAnswer), 'Правильный ответ отсутствует: ' + question.id);
  }
  total += questions.length;
}
assert.equal(total, 301, 'Во всех предметах должно быть 301 вопрос');

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../scripts/app.js', import.meta.url), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'В HTML обнаружены повторяющиеся id');
const requiredIds = [...app.matchAll(/\$\('#([^']+)'/g)].map(match => match[1]);
for (const elementId of requiredIds) assert.ok(ids.includes(elementId), 'Нет элемента #' + elementId + ' в index.html');
assert.match(app, /subjectSelector/);
console.log('PASS: 301 вопрос из трёх предметов; варианты ответов, маркеры и HTML-селекторы проверены.');
