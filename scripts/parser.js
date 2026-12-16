/**
 * QuestionParser — parser for the law section of the supplied question bank.
 * Keeps original Kazakh wording and the marked correct answer.
 */
export class QuestionParser {
  constructor() {
    this.questions = [];
    this.parts = [];
  }

  async loadFile(filePath = './law-questions.txt') {
    const response = await fetch(filePath, { cache: 'no-cache' });
    if (!response.ok) throw new Error('Не найден файл law-questions.txt');
    return (await response.text()).replace(/^\uFEFF/, '');
  }

  parseQuestions(content) {
    const blocks = [...content.matchAll(/<question2>\s*([\s\S]*?)(?=<question2>|$)/gi)];
    const parsed = [];

    for (const [index, match] of blocks.entries()) {
      const block = match[1].trim();
      const firstTag = block.search(/<(?:variantright|variant)>/i);
      const questionText = (firstTag >= 0 ? block.slice(0, firstTag) : block)
        .replace(/\s+/g, ' ').trim();
      const correctMatch = block.match(/<variantright>\s*([^<\r\n]+)/i);
      const correctAnswer = correctMatch?.[1]?.replace(/\s+/g, ' ').trim() || '';
      const alternatives = [...block.matchAll(/<variant>\s*([^<\r\n]+)/gi)]
        .map(item => item[1].replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      const variants = [correctAnswer, ...alternatives];
      const uniqueVariants = [...new Map(variants.map(value => [normalize(value), value])).values()];

      if (!questionText || !correctAnswer || uniqueVariants.length !== 5) continue;

      parsed.push({
        id: 'law_q' + (index + 1),
        sourceNumber: index + 1,
        text: questionText,
        correctAnswer,
        variants
      });
    }

    this.questions = parsed;
    return parsed;
  }

  organizeParts() {
    const partCount = Math.ceil(this.questions.length / 26);
    const baseSize = Math.floor(this.questions.length / partCount);
    const extra = this.questions.length % partCount;
    let offset = 0;

    this.parts = Array.from({ length: partCount }, (_, index) => {
      const size = baseSize + (index < extra ? 1 : 0);
      const questions = this.questions.slice(offset, offset + size).map((question, j) => ({
        ...question,
        id: 'law_p' + (index + 1) + '_q' + (j + 1),
        partNumber: index + 1,
        questionNumber: j + 1
      }));
      offset += size;
      return { partNumber: index + 1, questions };
    });
    return this.parts;
  }

  validateStructure() {
    const errors = [];
    if (!this.questions.length) errors.push('Не найдено ни одного вопроса раздела question2.');
    this.parts.forEach((part, index) => {
      if (!part.questions.length) errors.push('Пустая часть ' + (index + 1));
      part.questions.forEach((question, questionIndex) => {
        if (!question.text || !question.correctAnswer || question.variants.length !== 5) {
          errors.push('Некорректный вопрос в части ' + (index + 1) + ', №' + (questionIndex + 1));
        }
      });
    });
    return { valid: errors.length === 0, errors };
  }

  async initialize(filePath = './law-questions.txt') {
    const content = await this.loadFile(filePath);
    this.parseQuestions(content);
    this.organizeParts();
    return {
      parts: this.parts,
      totalQuestions: this.questions.length,
      validation: this.validateStructure()
    };
  }

  getPart(number) {
    if (!Number.isInteger(number) || number < 1 || number > this.parts.length) {
      throw new RangeError('Номер части должен быть от 1 до ' + this.parts.length);
    }
    return this.parts[number - 1];
  }

  getAllParts() { return this.parts; }
}

function normalize(value) {
  return String(value).normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
}
