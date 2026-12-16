import { QuestionParser } from './parser.js';
import { launchConfetti, pulseElement } from './effects.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const STORAGE_KEY = 'quiz-lab-state-v2';
const LANGUAGE_KEY = 'quiz-lab-language-v1';
const SUBJECT_KEY = 'quiz-lab-subject-v1';
const THEME_KEY = 'law-quiz-theme-v1';

const SUBJECTS = [
  { id: 'finance', tag: 'question1', count: 100, title: { ru: 'Финансовая грамотность', kk: 'Қаржылық сауаттылық' } },
  { id: 'law', tag: 'question2', count: 102, title: { ru: 'Право', kk: 'Құқық негіздері' } },
  { id: 'economy', tag: 'question3', count: 99, title: { ru: 'Экономика', kk: 'Экономика' } }
];

const state = {
  parts: [],
  subjects: {},
  subject: 'finance',
  currentPart: 1,
  currentQuestion: 1,
  answers: {},
  hints: {},
  checkedParts: {},
  viewMode: 'list',
  observer: null,
  language: 'ru'
};

const els = {
  subjectNav: $('#subjectSelector'),
  partNav: $('#partSelector'),
  questions: $('#questionContainer'),
  loading: $('#loadingState'),
  error: $('#errorState'),
  errorText: $('.error-message'),
  counter: $('#questionCounter'),
  progress: $('#progressFill'),
  progressText: $('#progressText'),
  answered: $('#answeredCount'),
  total: $('#totalCount'),
  partTotal: $('#totalCountToolbar'),
  reset: $('#resetBtn'),
  theme: $('#themeToggle'),
  random: $('#randomBtn'),
  check: $('#checkPartBtn'),
  result: $('#resultPanel'),
  resultText: $('#resultText'),
  top: $('#topBtn'),
  listMode: $('#listModeBtn'),
  cardMode: $('#cardModeBtn'),
  cardNavigation: $('#cardNavigation'),
  prevQuestion: $('#prevQuestionBtn'),
  nextQuestion: $('#nextQuestionBtn'),
  cardPosition: $('#cardPosition'),
  cardAnswered: $('#cardAnswered'),
  languageKk: $('#languageKkBtn'),
  languageRu: $('#languageRuBtn')
};

const UI_TEXT = {
  "ru": {
    "pageTitle": "Quiz Lab — три предмета",
    "meta": "Интерактивный тренажёр по финансовой грамотности, праву и экономике. Все 301 вопрос из исходного файла.",
    "brand": "Тренажёр по трём предметам",
    "intro": "Интерактивная подготовка по трём предметам",
    "kicker": "ФИНАНСЫ · ПРАВО · ЭКОНОМИКА · QUIZ LAB",
    "eyebrow": "Самостоятельная подготовка",
    "hero": "Подготовься по трём предметам.<br>В базе 301 вопрос.",
    "description": "Выбери предмет — финансовую грамотность, право или экономику. Все вопросы и ответы сохранены на казахском языке, как в исходном файле. Прогресс каждого предмета сохраняется отдельно.",
    "statQuestions": "вопросов в базе",
    "statParts": "предмета",
    "statVariants": "вариантов ответа",
    "chooseSubject": "Выбери предмет",
    "subjectDescription": "Все три блока исходного файла: финансовая грамотность, право и экономика.",
    "choosePart": "Выбери раздел",
    "partDescription": "Выбери одну из четырёх частей выбранного предмета.",
    "viewTitle": "Формат прохождения",
    "viewDescription": "Выбери, как удобнее отвечать",
    "list": "Список",
    "cards": "Карточки",
    "random": "Случайный",
    "reset": "Сбросить",
    "check": "Проверить раздел",
    "resultTitle": "Результат раздела",
    "loading": "Загружаю вопросы…",
    "footer": "Quiz Lab · 3 предмета · Прогресс сохраняется в этом браузере",
    "part": "Раздел",
    "questions": "вопросов",
    "answered": "отвечено",
    "completed": "завершено",
    "question": "ВОПРОС",
    "hint": "Подсказка",
    "showHint": "Показать правильный ответ и объяснение",
    "hideHint": "Скрыть правильный ответ и объяснение",
    "why": "Правильный ответ",
    "previous": "← Назад",
    "next": "Далее →",
    "last": "Последний вопрос",
    "noAnswers": "Сначала ответь хотя бы на один вопрос.",
    "resetConfirm": "Сбросить ответы и подсказки в этом разделе?",
    "resetDone": "Прогресс этого раздела сброшен.",
    "error": "Не удалось загрузить вопросы. Проверь, что questions.txt находится рядом с index.html.",
    "bankInfo": "В базе все 301 вопрос из исходного файла: финансы — 100, право — 102, экономика — 99.",
    "explanation": "В исходном файле этот вариант отмечен как правильный. «{answer}» соответствует формулировке вопроса: «{question}».",
    "partResult": "Правильно: {correct} из {answered} · {percent}%",
    "language": "Язык интерфейса",
    "subjectsAria": "Выбор предмета",
    "partsAria": "Выбор раздела теста",
    "cardNavAria": "Навигация по вопросам",
    "top": "Наверх",
    "quizProgress": "Прогресс теста",
    "mode": "Режим прохождения",
    "viewMode": "Режим отображения вопросов",
    "light": "Включить светлую тему",
    "dark": "Включить тёмную тему",
    "introAria": "Quiz Lab — запуск сайта"
  },
  "kk": {
    "pageTitle": "Quiz Lab — үш пән",
    "meta": "Қаржылық сауаттылық, құқық және экономика бойынша интерактивті тест. Бастапқы файлдағы 301 сұрақтың барлығы енгізілген.",
    "brand": "Үш пән бойынша тест-тренажер",
    "intro": "Үш пән бойынша интерактивті дайындық",
    "kicker": "ҚАРЖЫ · ҚҰҚЫҚ · ЭКОНОМИКА · QUIZ LAB",
    "eyebrow": "Өздігінен дайындалу",
    "hero": "Үш пән бойынша дайындал.<br>Базада 301 сұрақ бар.",
    "description": "Пәнді таңда: қаржылық сауаттылық, құқық немесе экономика. Барлық сұрақтар мен жауаптар бастапқы файлдағы қазақша мәтінінде сақталған. Әр пәннің прогресі бөлек сақталады.",
    "statQuestions": "Базадағы сұрақтар",
    "statParts": "пән",
    "statVariants": "Жауап нұсқалары",
    "chooseSubject": "Пәнді таңда",
    "subjectDescription": "Бастапқы файлдағы үш бөлімнің барлығы: қаржылық сауаттылық, құқық және экономика.",
    "choosePart": "Бөлімді таңда",
    "partDescription": "Таңдалған пәннің төрт бөлімінің бірін таңда.",
    "viewTitle": "Өту форматы",
    "viewDescription": "Жауап беруге ыңғайлы тәсілді таңда",
    "list": "Тізім",
    "cards": "Карточкалар",
    "random": "Кездейсоқ",
    "reset": "Тазарту",
    "check": "Бөлімді тексеру",
    "resultTitle": "Бөлім нәтижесі",
    "loading": "Сұрақтар жүктелуде…",
    "footer": "Quiz Lab · 3 пән · Прогресс осы браузерде сақталады",
    "part": "Бөлім",
    "questions": "сұрақ",
    "answered": "жауап берілді",
    "completed": "аяқталды",
    "question": "СҰРАҚ",
    "hint": "Көмек",
    "showHint": "Дұрыс жауапты көрсету",
    "hideHint": "Дұрыс жауапты жасыру",
    "why": "Дұрыс жауап",
    "previous": "← Артқа",
    "next": "Келесі →",
    "last": "Соңғы сұрақ",
    "noAnswers": "Алдымен кемінде бір сұраққа жауап бер.",
    "resetConfirm": "Осы бөлімдегі жауаптар мен көмектерді тазарту керек пе?",
    "resetDone": "Осы бөлімнің прогресі тазартылды.",
    "error": "Сұрақтарды жүктеу мүмкін болмады. questions.txt файлы index.html жанында тұрғанын тексер.",
    "bankInfo": "Базада бастапқы файлдағы 301 сұрақтың барлығы бар: қаржы — 100, құқық — 102, экономика — 99.",
    "explanation": "Бастапқы файлда осы нұсқа дұрыс деп белгіленген. «{answer}» жауабы «{question}» сұрағына сәйкес келеді.",
    "partResult": "Дұрыс: {correct} / {answered} · {percent}%",
    "language": "Интерфейс тілі",
    "subjectsAria": "Пәнді таңдау",
    "partsAria": "Тест бөлімін таңдау",
    "cardNavAria": "Сұрақтар арасында өту",
    "top": "Жоғарыға",
    "quizProgress": "Тест прогресі",
    "mode": "Өту режимі",
    "viewMode": "Сұрақтарды көрсету режимі",
    "light": "Жарық тақырыпты қосу",
    "dark": "Қараңғы тақырыпты қосу",
    "introAria": "Quiz Lab — сайт іске қосылуда"
  }
};

const t = key => UI_TEXT[state.language][key] ?? key;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
const saveKey = (subjectId = state.subject) => STORAGE_KEY + '-' + subjectId + '-' + state.language;

function icon(name) {
  const paths = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon: '<path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13Z"/>',
    bulb: '<path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.8.6 1 1.3 1 2.3h6c0-1 .2-1.7 1-2.3A7 7 0 0 0 12 2Z"/>',
    shuffle: '<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h2.5a6 6 0 0 0 4.2-1.7l6.6-8.6A6 6 0 0 1 19.5 6H22M2 6h2.5a6 6 0 0 1 4.2 1.7l1.2 1.5m3.4 4.6 1.2 1.5a6 6 0 0 0 4.2 1.7H22"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M12 19V5m-7 7 7-7 7 7"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`;
}

function seededShuffle(items, seed) {
  const array = [...items];
  let value = seed * 9301 + 49297;
  for (let i = array.length - 1; i > 0; i--) {
    value = (value * 233 + 17) % 100003;
    const j = value % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function updateStaticLanguage() {
  const text = UI_TEXT[state.language];
  document.documentElement.lang = state.language === 'kk' ? 'kk' : 'ru';
  document.title = text.pageTitle;
  $('meta[name="description"]').setAttribute('content', text.meta);
  $('.brand-copy small').textContent = text.brand;
  $('.hero .eyebrow').textContent = text.eyebrow;
  $('.hero h1').innerHTML = text.hero;
  $('.hero p').textContent = text.description;
  const stats = $$('.hero-stats .stat');
  if (stats[0]) { stats[0].querySelector('strong').textContent = '301'; stats[0].querySelector('span').textContent = text.statQuestions; }
  if (stats[1]) { stats[1].querySelector('strong').textContent = '3'; stats[1].querySelector('span').textContent = text.statParts; }
  if (stats[2]) { stats[2].querySelector('strong').textContent = '5'; stats[2].querySelector('span').textContent = text.statVariants; }
  $('#subjectHeading').textContent = text.chooseSubject;
  $('#subjectDescription').textContent = text.subjectDescription;
  $('#partHeading').textContent = text.choosePart;
  $('#partDescription').textContent = text.partDescription;
  $('.view-switch-copy strong').textContent = text.viewTitle;
  $('.view-switch-copy span').textContent = text.viewDescription;
  els.listMode.innerHTML = '☷ ' + text.list;
  els.cardMode.innerHTML = '▣ ' + text.cards;
  els.random.innerHTML = '<span>⤨</span> ' + text.random;
  els.reset.innerHTML = '<span>↻</span> ' + text.reset;
  els.check.innerHTML = '<span>✓</span> ' + text.check;
  els.result.querySelector('strong').textContent = text.resultTitle;
  els.loading.querySelector('p').textContent = text.loading;
  $('.app-shell > .footer-note').textContent = text.footer;
  $('.intro-title').innerHTML = 'LAW <span>QUIZ LAB</span>';
  $('.intro-subtitle').textContent = text.intro;
  $('.intro-kicker').textContent = text.kicker;
  $('.intro-footer span:first-child').textContent = text.eyebrow.toLocaleUpperCase();
  $('.intro-screen').setAttribute('aria-label', text.introAria);
  $('.brand-copy strong').textContent = 'LAW · QUIZ LAB';
  $('.brand-mark').textContent = 'LAW';
  $('.language-switch').setAttribute('aria-label', text.language);
  els.top.setAttribute('aria-label', text.top);
  els.subjectNav.setAttribute('aria-label', text.subjectsAria);
  els.partNav.setAttribute('aria-label', text.partsAria);
  els.cardNavigation.setAttribute('aria-label', text.cardNavAria);
  $('.quiz-toolbar').setAttribute('aria-label', text.quizProgress);
  $('.view-switch').setAttribute('aria-label', text.mode);
  $('.view-switch-buttons').setAttribute('aria-label', text.viewMode);
  els.prevQuestion.textContent = text.previous;
  if (els.nextQuestion) els.nextQuestion.textContent = text.next;
  els.languageKk.classList.toggle('active', state.language === 'kk');
  els.languageRu.classList.toggle('active', state.language === 'ru');
  els.languageKk.setAttribute('aria-pressed', String(state.language === 'kk'));
  els.languageRu.setAttribute('aria-pressed', String(state.language === 'ru'));
  els.theme.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? text.light : text.dark);
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey()) || '{}');
    state.answers = saved.answers && typeof saved.answers === 'object' ? saved.answers : {};
    state.hints = saved.hints && typeof saved.hints === 'object' ? saved.hints : {};
    state.checkedParts = saved.checkedParts && typeof saved.checkedParts === 'object' ? saved.checkedParts : {};
    state.currentPart = Number.isInteger(saved.currentPart) ? saved.currentPart : 1;
    state.currentQuestion = Number.isInteger(saved.currentQuestion) ? saved.currentQuestion : 1;
    state.viewMode = saved.viewMode === 'cards' ? 'cards' : 'list';
  } catch {
    state.answers = {};
    state.hints = {};
    state.checkedParts = {};
    state.currentPart = 1;
    state.currentQuestion = 1;
    state.viewMode = 'list';
  }
}

function saveState() {
  try {
    localStorage.setItem(saveKey(), JSON.stringify({
      answers: state.answers,
      hints: state.hints,
      checkedParts: state.checkedParts,
      currentPart: state.currentPart,
      currentQuestion: state.currentQuestion,
      viewMode: state.viewMode
    }));
  } catch {}
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  els.theme.setAttribute('aria-label', theme === 'dark' ? t('light') : t('dark'));
  els.theme.innerHTML = theme === 'dark' ? icon('sun') : icon('moon');
}

function initTheme() {
  let theme = 'dark';
  try { theme = localStorage.getItem(THEME_KEY) || 'dark'; } catch {}
  setTheme(theme === 'light' ? 'light' : 'dark');
}

function savedAnswersFor(subjectId) {
  if (subjectId === state.subject) return state.answers;
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey(subjectId)) || '{}');
    return saved.answers && typeof saved.answers === 'object' ? saved.answers : {};
  } catch { return {}; }
}

function renderSubjectButtons() {
  els.subjectNav.replaceChildren();
  SUBJECTS.forEach(subject => {
    const button = document.createElement('button');
    button.className = 'part-btn subject-btn';
    button.type = 'button';
    button.dataset.subject = subject.id;
    const label = document.createElement('span');
    label.className = 'part-label';
    label.textContent = subject.title[state.language];
    const meta = document.createElement('span');
    meta.className = 'part-meta';
    button.append(label, meta);
    els.subjectNav.append(button);
  });
  updateSubjectButtons();
}

function updateSubjectButtons() {
  if (!state.subjects || !Object.keys(state.subjects).length) return;
  $$('.subject-btn', els.subjectNav).forEach(button => {
    const subjectId = button.dataset.subject;
    const subject = SUBJECTS.find(item => item.id === subjectId);
    const subjectData = state.subjects[subjectId];
    if (!subject || !subjectData) return;
    const answers = savedAnswersFor(subjectId);
    const questions = subjectData.parts.flatMap(part => part.questions);
    const done = questions.filter(question => answers[question.id] !== undefined).length;
    $('.part-meta', button).textContent = done + '/' + subject.count + ' ' + t('answered');
    button.classList.toggle('active', subjectId === state.subject);
    button.classList.toggle('complete', done === subject.count);
  });
}
function renderParts() {
  els.partNav.replaceChildren();
  state.parts.forEach(part => {
    const button = document.createElement('button');
    button.className = 'part-btn';
    button.type = 'button';
    button.dataset.part = part.partNumber;
    button.innerHTML = `<span class="part-label">${t('part')} ${part.partNumber}</span><span class="part-meta"></span>`;
    els.partNav.append(button);
  });
  updatePartButtons();
}

function updatePartButtons() {
  $$('.part-btn', els.partNav).forEach(button => {
    const part = state.parts[Number(button.dataset.part) - 1];
    if (!part) return;
    const done = part.questions.filter(q => state.answers[q.id] !== undefined).length;
    $('.part-meta', button).textContent = `${done}/${part.questions.length} ${t('answered')}`;
    button.classList.toggle('active', part.partNumber === state.currentPart);
    button.classList.toggle('complete', done === part.questions.length && done > 0);
  });
}

function updateExplanation(question, card) {
  const explanation = $('.explanation', card);
  const heading = document.createElement('strong');
  heading.textContent = t('why');
  const body = document.createElement('p');
  body.textContent = fill(t('explanation'), {
    answer: question.correctAnswer,
    question: question.text.replace(/[?？]+$/, '').trim()
  });
  explanation.replaceChildren(heading, body);
  explanation.classList.add('visible');
}

function setHintUI(question, card, visible) {
  const button = $('.hint-btn', card);
  const explanation = $('.explanation', card);
  button.classList.toggle('active', visible);
  button.setAttribute('aria-pressed', String(visible));
  button.setAttribute('aria-label', visible ? t('hideHint') : t('showHint'));
  if (visible) {
    $$('.option', card).forEach(option => {
      option.classList.toggle('correct', option.dataset.answer === question.correctAnswer);
      option.classList.toggle('answer-revealed', option.dataset.answer === question.correctAnswer);
    });
    updateExplanation(question, card);
  } else {
    explanation.replaceChildren();
    explanation.classList.remove('visible');
    $$('.option', card).forEach(option => option.classList.remove('correct', 'incorrect', 'answer-revealed'));
  }
}

function createQuestionCard(question) {
  const card = document.createElement('article');
  card.className = 'question-card';
  card.id = question.id;
  card.dataset.questionNumber = question.questionNumber;

  const header = document.createElement('div');
  header.className = 'question-header';
  const number = document.createElement('span');
  number.className = 'question-number';
  number.textContent = `${t('question')} ${String(question.questionNumber).padStart(2, '0')}`;

  const hint = document.createElement('button');
  hint.className = 'hint-btn';
  hint.type = 'button';
  const hintVisible = Boolean(state.hints[question.id]);
  hint.setAttribute('aria-label', hintVisible ? t('hideHint') : t('showHint'));
  hint.setAttribute('aria-pressed', String(hintVisible));
  hint.innerHTML = `${icon('bulb')}<span>${t('hint')}</span>`;
  if (hintVisible) hint.classList.add('active');
  header.append(number, hint);

  const title = document.createElement('h2');
  title.className = 'question-text';
  title.textContent = question.text;

  const options = document.createElement('div');
  options.className = 'answer-options';
  const shuffled = seededShuffle(question.variants, question.sourceNumber);
  shuffled.forEach((answer, index) => {
    const label = document.createElement('label');
    label.className = 'option';
    label.dataset.answer = answer;
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = question.id;
    radio.value = String(index);
    radio.dataset.questionId = question.id;
    radio.dataset.answer = answer;
    const marker = document.createElement('span');
    marker.className = 'option-marker';
    marker.textContent = String.fromCharCode(65 + index);
    const answerText = document.createElement('span');
    answerText.className = 'option-text';
    answerText.textContent = answer;
    label.append(radio, marker, answerText);
    options.append(label);
  });

  const saved = state.answers[question.id];
  if (saved !== undefined) {
    const selected = [...options.querySelectorAll('input')].find(input => input.dataset.answer === saved);
    if (selected) {
      selected.checked = true;
      selected.closest('.option').classList.add('selected');
    }
  }

  const explanation = document.createElement('div');
  explanation.className = 'explanation';
  explanation.setAttribute('aria-live', 'polite');
  card.append(header, title, options, explanation);
  if (hintVisible) setHintUI(question, card, true);
  return card;
}

function updateCardNavigation() {
  const part = state.parts[state.currentPart - 1];
  if (!part || state.viewMode !== 'cards') return;
  const total = part.questions.length;
  const done = part.questions.filter(q => state.answers[q.id] !== undefined).length;
  els.cardPosition.textContent = `${state.currentQuestion} / ${total}`;
  els.cardAnswered.textContent = `${done} ${t('answered')}`;
  els.prevQuestion.disabled = state.currentQuestion <= 1;
  els.nextQuestion.disabled = state.currentQuestion >= total;
  els.nextQuestion.textContent = state.currentQuestion >= total ? t('last') : t('next');
}

function updateProgress() {
  const part = state.parts[state.currentPart - 1];
  if (!part) return;
  const answered = part.questions.filter(q => state.answers[q.id] !== undefined).length;
  const total = part.questions.length;
  els.answered.textContent = String(answered);
  els.partTotal.textContent = String(total);
  els.progress.style.width = `${total ? answered / total * 100 : 0}%`;
  els.progressText.textContent = `${Math.round(total ? answered / total * 100 : 0)}% ${t('completed')}`;
  updatePartButtons();
  updateSubjectButtons();
  updateCardNavigation();
}

function renderQuestions() {
  if (!state.parts.length) return;
  if (state.observer) state.observer.disconnect();
  const part = state.parts[state.currentPart - 1];
  const questions = state.viewMode === 'cards' ? [part.questions[state.currentQuestion - 1]] : part.questions;
  const fragment = document.createDocumentFragment();
  questions.filter(Boolean).forEach(question => {
    const card = createQuestionCard(question);
    card.style.setProperty('--card-index', question.questionNumber - 1);
    fragment.append(card);
  });
  els.questions.replaceChildren(fragment);
  els.questions.classList.remove('part-enter');
  requestAnimationFrame(() => els.questions.classList.add('part-enter'));
  els.questions.classList.toggle('card-view', state.viewMode === 'cards');
  els.counter.textContent = `${t('question')} ${state.currentQuestion} / ${part.questions.length}`;
  els.cardNavigation.hidden = state.viewMode !== 'cards';
  updateCardNavigation();
  els.result.classList.remove('visible');

  if (state.viewMode === 'list' && 'IntersectionObserver' in window) {
    state.observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const next = Number(visible.target.dataset.questionNumber);
      if (next !== state.currentQuestion) {
        state.currentQuestion = next;
        els.counter.textContent = `${t('question')} ${next} / ${part.questions.length}`;
        saveState();
      }
    }, { root: null, rootMargin: '-15% 0px -65% 0px', threshold: [0, .2, .5] });
    $$('.question-card', els.questions).forEach(card => state.observer.observe(card));
  }
  updateProgress();
}

function goToQuestion(number) {
  const total = state.parts[state.currentPart - 1]?.questions.length || 1;
  state.currentQuestion = Math.max(1, Math.min(total, number));
  renderQuestions();
  saveState();
}

function selectPart(number) {
  if (!Number.isInteger(number) || number < 1 || number > state.parts.length) return;
  state.currentPart = number;
  state.currentQuestion = 1;
  renderParts();
  renderQuestions();
  saveState();
}

function setViewMode(mode) {
  if (!['list', 'cards'].includes(mode) || state.viewMode === mode) return;
  if (state.observer) state.observer.disconnect();
  state.viewMode = mode;
  els.listMode.classList.toggle('active', mode === 'list');
  els.cardMode.classList.toggle('active', mode === 'cards');
  els.listMode.setAttribute('aria-pressed', String(mode === 'list'));
  els.cardMode.setAttribute('aria-pressed', String(mode === 'cards'));
  renderQuestions();
  saveState();
}

function handleAnswer(input) {
  const questionId = input.dataset.questionId;
  const answer = input.dataset.answer;
  state.answers[questionId] = answer;
  const card = document.getElementById(questionId);
  $$('.option', card).forEach(option => option.classList.toggle('selected', option.contains(input)));
  updateProgress();
  saveState();
}

function toggleHint(questionId) {
  const question = state.parts.flatMap(part => part.questions).find(item => item.id === questionId);
  const card = document.getElementById(questionId);
  if (!question || !card) return;
  const visible = !Boolean(state.hints[questionId]);
  if (visible) state.hints[questionId] = true;
  else delete state.hints[questionId];
  setHintUI(question, card, visible);
  saveState();
}

function checkPart() {
  const part = state.parts[state.currentPart - 1];
  const answered = part.questions.filter(question => state.answers[question.id] !== undefined);
  if (!answered.length) {
    showToast(t('noAnswers'));
    return;
  }
  let correct = 0;
  part.questions.forEach(question => {
    const selected = state.answers[question.id];
    if (selected === undefined) return;
    if (selected.trim().toLocaleLowerCase() === question.correctAnswer.trim().toLocaleLowerCase()) correct++;
    state.hints[question.id] = true;
    const card = document.getElementById(question.id);
    if (card) setHintUI(question, card, true);
  });
  const percent = Math.round(correct / answered.length * 100);
  els.resultText.textContent = fill(t('partResult'), { correct, answered: answered.length, percent });
  els.result.classList.add('visible');
  pulseElement(els.result);
  if (percent >= 70) launchConfetti();
  state.checkedParts[state.currentPart] = { correct, answered: answered.length };
  saveState();
}

function resetPart() {
  const part = state.parts[state.currentPart - 1];
  if (!window.confirm(t('resetConfirm'))) return;
  part.questions.forEach(question => {
    delete state.answers[question.id];
    delete state.hints[question.id];
  });
  delete state.checkedParts[state.currentPart];
  saveState();
  renderQuestions();
  showToast(t('resetDone'));
}

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function bindEvents() {
  els.subjectNav.addEventListener('click', event => {
    const button = event.target.closest('[data-subject]');
    if (button) changeSubject(button.dataset.subject);
  });
  els.partNav.addEventListener('click', event => {
    const button = event.target.closest('[data-part]');
    if (button) selectPart(Number(button.dataset.part));
  });
  els.questions.addEventListener('change', event => {
    const input = event.target.closest('input[type="radio"][data-question-id]');
    if (input) handleAnswer(input);
  });
  els.questions.addEventListener('click', event => {
    const button = event.target.closest('.hint-btn');
    if (button) {
      const card = button.closest('.question-card');
      if (card) toggleHint(card.id);
    }
  });
  els.theme.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  els.listMode.addEventListener('click', () => setViewMode('list'));
  els.cardMode.addEventListener('click', () => setViewMode('cards'));
  els.check.addEventListener('click', checkPart);
  els.reset.addEventListener('click', resetPart);
  els.prevQuestion.addEventListener('click', () => goToQuestion(state.currentQuestion - 1));
  els.nextQuestion.addEventListener('click', () => goToQuestion(state.currentQuestion + 1));
  els.languageKk.addEventListener('click', () => changeLanguage('kk'));
  els.languageRu.addEventListener('click', () => changeLanguage('ru'));
  els.random.addEventListener('click', () => {
    const part = state.parts[state.currentPart - 1];
    if (!part?.questions.length) return;
    const target = Math.floor(Math.random() * part.questions.length) + 1;
    if (state.viewMode === 'cards') goToQuestion(target);
    else {
      state.currentQuestion = target;
      saveState();
      document.getElementById(part.questions[target - 1].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  els.top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function changeSubject(subjectId) {
  if (!state.subjects[subjectId] || subjectId === state.subject) return;
  saveState();
  state.subject = subjectId;
  try { localStorage.setItem(SUBJECT_KEY, subjectId); } catch {}
  loadSavedState();
  state.parts = state.subjects[state.subject].parts;
  state.currentPart = Math.max(1, Math.min(state.parts.length, state.currentPart));
  state.currentQuestion = Math.max(1, Math.min(state.parts[state.currentPart - 1].questions.length, state.currentQuestion));
  renderSubjectButtons();
  renderParts();
  renderQuestions();
  updateBankInfo();
  saveState();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function changeLanguage(language) {
  if (!['kk', 'ru'].includes(language) || language === state.language) return;
  saveState();
  state.language = language;
  try { localStorage.setItem(LANGUAGE_KEY, language); } catch {}
  updateStaticLanguage();
  renderSubjectButtons();
  renderParts();
  renderQuestions();
  updateBankInfo();
}

function updateBankInfo() {
  $('#bankInfo').textContent = t('bankInfo');
}

async function init() {
  try { state.language = localStorage.getItem(LANGUAGE_KEY) === 'kk' ? 'kk' : 'ru'; } catch { state.language = 'ru'; }
  try {
    const savedSubject = localStorage.getItem(SUBJECT_KEY);
    state.subject = SUBJECTS.some(subject => subject.id === savedSubject) ? savedSubject : 'finance';
  } catch { state.subject = 'finance'; }
  els.top.innerHTML = icon('arrow');
  initTheme();
  bindEvents();
  updateStaticLanguage();

  try {
    const parser = new QuestionParser();
    const source = await parser.loadFile('./questions.txt');
    let totalQuestions = 0;
    for (const subject of SUBJECTS) {
      const questions = parser.parseQuestions(source, subject.tag, subject.id);
      const parts = parser.organizeParts();
      const validation = parser.validateStructure();
      if (validation.errors.length || questions.length !== subject.count || parts.length !== 4) {
        throw new Error(validation.errors.join('; ') || 'Не прошла проверка предмета: ' + subject.id);
      }
      state.subjects[subject.id] = { parts, totalQuestions: questions.length };
      totalQuestions += questions.length;
    }
    if (totalQuestions !== 301) throw new Error('Ожидалось 301 вопрос, найдено: ' + totalQuestions);
    loadSavedState();
    state.parts = state.subjects[state.subject].parts;
    state.currentPart = Math.max(1, Math.min(state.parts.length, state.currentPart));
    state.currentQuestion = Math.max(1, Math.min(state.parts[state.currentPart - 1].questions.length, state.currentQuestion));
    els.loading.hidden = true;
    els.total.textContent = '301';
    updateStaticLanguage();
    renderSubjectButtons();
    renderParts();
    renderQuestions();
    updateBankInfo();
    saveState();
  } catch (error) {
    els.loading.hidden = true;
    els.error.hidden = false;
    els.errorText.textContent = t('error') + ' ' + (error?.message || '');
    console.error('Question bank loading failed:', error);
  }
}
document.addEventListener('DOMContentLoaded', init);
