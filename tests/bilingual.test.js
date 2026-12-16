import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const raw = fs.readFileSync(new URL('../law-questions.txt', import.meta.url), 'utf8').replace(/^\uFEFF/, '');
const tags = [...raw.matchAll(/<question2>/gi)].length;
const rightTags = [...raw.matchAll(/<variantright>/gi)].length;
const alternatives = [...raw.matchAll(/<variant>/gi)].length;
const parser = new QuestionParser();
const questions = parser.parseQuestions(raw);
const parts = parser.organizeParts();
const app = fs.readFileSync(new URL('../scripts/app.js', import.meta.url), 'utf8');

assert.equal(tags, 102, 'В исходном правовом блоке должно быть 102 вопроса');
assert.equal(rightTags, 102, 'У каждого вопроса должен быть один маркер правильного ответа');
assert.equal(alternatives, 408, 'У каждого вопроса должно быть четыре альтернативы');
assert.equal(questions.length, 102, 'Парсер должен загрузить только question2');
assert.deepEqual(parts.map(part => part.questions.length), [26, 26, 25, 25]);
assert.match(app, /pageTitle: 'Право — Quiz Lab'/);
assert.match(app, /pageTitle: 'Құқық негіздері — Quiz Lab'/);
assert.match(app, /changeLanguage\(language\)/);

console.log('PASS language UI: интерфейс ҚАЗ/РУС; источник содержит 102 правовых вопроса, 4 альтернативы и один отмеченный ответ.');
