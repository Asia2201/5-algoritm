// Інтерактивний навчальний вебсайт для 5 класу
// Тема: "Алгоритми та програми (Лінійні та циклічні алгоритми)"
// Оцінювання:
//   - 4 практичні завдання * 2 бали = 8 балів
//   - 12 тестових завдань (8 вибір * 1 б. = 8 б.; 2 відповідність * 2 б. = 4 б.; 2 відкриті * 1 б. = 2 б.) = 14 балів
//   - Разом: 22 бали = 11 шкільних балів (1 шкільний бал = 2 бали роботи)

const STORAGE_KEY = 'algo_5grade_linear_loops_v1';

const defaultState = {
    studentName: '',
    studentClass: '',
    startTime: null,
    elapsedSeconds: 0,
    timerRunning: false,
    practice: {
        p1: { solved: false, userAnswer: '', attempts: 0 },
        p2: { solved: false, userAnswer: '', attempts: 0 },
        p3: { solved: false, userAnswer: '', attempts: 0 },
        p4: { solved: false, userAnswer: '', attempts: 0 }
    },
    quiz: {
        submitted: false,
        single: {},
        match: {},
        open: {},
        score: 0,
        details: {}
    }
};

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(defaultState));
        const parsed = JSON.parse(raw);
        return {
            ...defaultState,
            ...parsed,
            practice: { ...defaultState.practice, ...(parsed.practice || {}) },
            quiz: {
                ...defaultState.quiz,
                ...(parsed.quiz || {}),
                single: (parsed.quiz && parsed.quiz.single) || {},
                match: (parsed.quiz && parsed.quiz.match) || {},
                open: (parsed.quiz && parsed.quiz.open) || {},
                details: (parsed.quiz && parsed.quiz.details) || {}
            }
        };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultState));
    }
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetAllProgress() {
    if (confirm('Ви дійсно бажаєте очистити всі відповіді, ПІБ та обнулити таймер?')) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.href = 'index.html';
    }
}

function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calculateScores(state) {
    let practicePoints = 0;
    let practiceSolvedCount = 0;
    ['p1', 'p2', 'p3', 'p4'].forEach(key => {
        if (state.practice[key] && state.practice[key].solved) {
            practicePoints += 2;
            practiceSolvedCount += 1;
        }
    });

    const quizPoints = state.quiz.submitted ? Number(state.quiz.score) : 0;
    const totalPoints = Number((practicePoints + quizPoints).toFixed(1));
    const schoolGrade = Number((totalPoints / 2).toFixed(1));

    return {
        practicePoints,
        practiceMax: 8,
        practiceSolvedCount,
        quizPoints,
        quizMax: 14,
        totalPoints,
        totalMax: 22,
        schoolGrade,
        schoolMax: 11
    };
}

let timerInterval = null;

function updateHeaderScore(state) {
    const scoreDisplay = document.getElementById('header-score-info');
    if (scoreDisplay) {
        const s = calculateScores(state);
        scoreDisplay.textContent = `${s.totalPoints} / 22 б. (${s.schoolGrade} / 11)`;
    }
}

function initHeaderAndTimer(activePageIndex) {
    const state = loadState();

    const studentDisplay = document.getElementById('header-student-info');
    if (studentDisplay) {
        if (state.studentName && state.studentClass) {
            studentDisplay.textContent = `${state.studentName} (${state.studentClass})`;
        } else {
            studentDisplay.textContent = 'Не вказано';
        }
    }

    updateHeaderScore(state);

    const timerDisplay = document.getElementById('header-timer');
    if (state.studentName && !state.timerRunning && activePageIndex < 4) {
        state.timerRunning = true;
        saveState(state);
    }

    if (activePageIndex === 4 && state.timerRunning) {
        state.timerRunning = false;
        saveState(state);
    }

    if (timerDisplay) {
        timerDisplay.textContent = formatTime(state.elapsedSeconds);
    }

    if (state.timerRunning) {
        timerInterval = setInterval(() => {
            const current = loadState();
            if (!current.timerRunning) {
                clearInterval(timerInterval);
                return;
            }
            current.elapsedSeconds += 1;
            saveState(current);
            if (timerDisplay) {
                timerDisplay.textContent = formatTime(current.elapsedSeconds);
            }
        }, 1000);
    }
}

function initPage1() {
    const state = loadState();
    const nameInput = document.getElementById('student-name');
    const classSelect = document.getElementById('student-class');
    const form = document.getElementById('student-form');
    const statusBox = document.getElementById('registration-status');

    if (nameInput && state.studentName) nameInput.value = state.studentName;
    if (classSelect && state.studentClass) classSelect.value = state.studentClass;

    if (statusBox && state.studentName && state.studentClass) {
        statusBox.innerHTML = `<div class="feedback-msg success" style="display:block;">
            Привіт, <strong>${state.studentName}</strong> (${state.studentClass})! Можеш переходити до симуляторів та практичних завдань.
        </div>`;
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = nameInput.value.trim();
            const classVal = classSelect.value.trim();

            if (nameVal.length < 3) {
                alert('Будь ласка, введи своє прізвище та ім’я (мінімум 3 літери).');
                return;
            }
            if (!classVal) {
                alert('Будь ласка, обери свій клас зі списку.');
                return;
            }

            const current = loadState();
            current.studentName = nameVal;
            current.studentClass = classVal;
            if (!current.startTime) {
                current.startTime = new Date().toISOString();
            }
            current.timerRunning = true;
            saveState(current);

            window.location.href = 'simulators.html';
        });
    }
}

function initSimulatorsAndPractice() {
    initSim1Robot();
    initSim2Flowers();
    initSim3Compare();
    initPracticeTasks();
}

function initSim1Robot() {
    const boardEl = document.getElementById('robot-grid');
    const queueEl = document.getElementById('robot-queue');
    const statusEl = document.getElementById('robot-status');
    if (!boardEl || !queueEl) return;

    const map = [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 0, 0],
        [0, 0, 0, 0, 1],
        [1, 1, 0, 1, 0],
        [0, 0, 0, 0, 2]
    ];
    let robotPos = { r: 0, c: 0 };
    let commands = [];
    let isRunning = false;

    const cmdLabels = {
        'UP': '⬆️ Вгору',
        'DOWN': '⬇️ Вниз',
        'LEFT': '⬅️ Ліворуч',
        'RIGHT': '➡️ Праворуч'
    };

    function renderBoard() {
        boardEl.innerHTML = '';
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                if (map[r][c] === 1) {
                    cell.classList.add('wall');
                    cell.textContent = '🧱';
                } else if (map[r][c] === 2) {
                    cell.classList.add('goal');
                }

                if (robotPos.r === r && robotPos.c === c) {
                    cell.textContent = '🤖';
                } else if (map[r][c] === 2) {
                    cell.textContent = '⭐';
                }
                boardEl.appendChild(cell);
            }
        }
    }

    function renderQueue() {
        if (commands.length === 0) {
            queueEl.innerHTML = '<span style="color:var(--text-muted); font-size:0.9rem;">Додай команди кнопками нижче...</span>';
            return;
        }
        queueEl.innerHTML = commands.map((cmd, idx) => `<span class="cmd-chip">${idx + 1}. ${cmdLabels[cmd]}</span>`).join('');
    }

    document.querySelectorAll('.robot-add-cmd').forEach(btn => {
        btn.addEventListener('click', () => {
            if (isRunning) return;
            if (commands.length >= 14) {
                statusEl.className = 'feedback-msg error';
                statusEl.textContent = 'Максимум 14 команд у програмі!';
                return;
            }
            commands.push(btn.dataset.cmd);
            renderQueue();
        });
    });

    const clearBtn = document.getElementById('robot-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (isRunning) return;
            commands = [];
            robotPos = { r: 0, c: 0 };
            statusEl.style.display = 'none';
            renderBoard();
            renderQueue();
        });
    }

    const runBtn = document.getElementById('robot-run-btn');
    if (runBtn) {
        runBtn.addEventListener('click', () => {
            if (isRunning || commands.length === 0) return;
            isRunning = true;
            robotPos = { r: 0, c: 0 };
            renderBoard();
            statusEl.style.display = 'none';

            let step = 0;
            const interval = setInterval(() => {
                if (step >= commands.length) {
                    clearInterval(interval);
                    isRunning = false;
                    if (robotPos.r === 4 && robotPos.c === 4) {
                        statusEl.className = 'feedback-msg success';
                        statusEl.textContent = `Успіх! Робот дістався зірочки за ${commands.length} кроків!`;
                    } else {
                        statusEl.className = 'feedback-msg error';
                        statusEl.textContent = 'Алгоритм завершився, але Робот ще не біля зірочки ⭐. Спробуй додати команди!';
                    }
                    return;
                }

                const cmd = commands[step];
                let nr = robotPos.r;
                let nc = robotPos.c;
                if (cmd === 'UP') nr--;
                if (cmd === 'DOWN') nr++;
                if (cmd === 'LEFT') nc--;
                if (cmd === 'RIGHT') nc++;

                if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5 || map[nr][nc] === 1) {
                    clearInterval(interval);
                    isRunning = false;
                    statusEl.className = 'feedback-msg error';
                    statusEl.textContent = `Ой! На кроці ${step + 1} (${cmdLabels[cmd]}) Робот натрапив на стіну або межу поля.`;
                    return;
                }

                robotPos = { r: nr, c: nc };
                renderBoard();
                step++;
            }, 380);
        });
    }

    renderBoard();
    renderQueue();
}

function initSim2Flowers() {
    const rowEl = document.getElementById('flower-row');
    const countSelect = document.getElementById('loop-count-select');
    const runBtn = document.getElementById('flower-run-btn');
    const resetBtn = document.getElementById('flower-reset-btn');
    const statusEl = document.getElementById('flower-status');
    if (!rowEl || !countSelect || !runBtn) return;

    const totalPots = 6;
    let wateredCount = 0;
    let activeIdx = -1;
    let running = false;

    function renderPots() {
        rowEl.innerHTML = '';
        for (let i = 0; i < totalPots; i++) {
            const pot = document.createElement('div');
            pot.className = 'flower-pot';
            if (i < wateredCount) pot.classList.add('watered');
            if (i === activeIdx) pot.classList.add('active-pot');
            pot.innerHTML = `
                <div style="font-size:1.5rem;">${i < wateredCount ? '🌷' : '🌱'}</div>
                <div style="font-size:0.8rem; font-weight:600; margin-top:4px;">Квітка ${i + 1}</div>
            `;
            rowEl.appendChild(pot);
        }
    }

    runBtn.addEventListener('click', () => {
        if (running) return;
        running = true;
        wateredCount = 0;
        activeIdx = -1;
        renderPots();
        statusEl.style.display = 'none';

        const n = parseInt(countSelect.value, 10);
        let iter = 0;
        const timer = setInterval(() => {
            if (iter >= n) {
                clearInterval(timer);
                activeIdx = -1;
                renderPots();
                running = false;
                if (n === 6) {
                    statusEl.className = 'feedback-msg success';
                    statusEl.textContent = 'Чудово! Цикл «Повторити 6 разів» полив усі 6 квіток!';
                } else {
                    statusEl.className = 'feedback-msg error';
                    statusEl.textContent = `Цикл виконався ${n} раз(и), тому полито лише ${n} із 6 квіток. Обери правильну кількість повторень!`;
                }
                return;
            }
            activeIdx = iter;
            wateredCount = iter + 1;
            renderPots();
            iter++;
        }, 420);
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (running) return;
            wateredCount = 0;
            activeIdx = -1;
            statusEl.style.display = 'none';
            renderPots();
        });
    }

    renderPots();
}

function initSim3Compare() {
    const modeSelect = document.getElementById('algo-mode-select');
    const codePreview = document.getElementById('sim3-code-preview');
    const stepsRow = document.getElementById('sim3-steps-row');
    const runBtn = document.getElementById('sim3-run-btn');
    if (!modeSelect || !codePreview || !stepsRow || !runBtn) return;

    function updatePreview() {
        const mode = modeSelect.value;
        if (mode === 'linear') {
            codePreview.textContent = `1. Переміститись на 50 кроків
2. Повернути на 90°
3. Переміститись на 50 кроків
4. Повернути на 90°
5. Переміститись на 50 кроків
6. Повернути на 90°
7. Переміститись на 50 кроків
8. Повернути на 90°`;
        } else {
            codePreview.textContent = `Повторити 4 рази:
    1. Переміститись на 50 кроків
    2. Повернути на 90°`;
        }
        stepsRow.innerHTML = '';
    }

    modeSelect.addEventListener('change', updatePreview);

    runBtn.addEventListener('click', () => {
        const mode = modeSelect.value;
        stepsRow.innerHTML = '';
        const labels = mode === 'linear'
            ? ['Сторона 1 (2 команди)', 'Сторона 2 (2 команди)', 'Сторона 3 (2 команди)', 'Сторона 4 (2 команди)']
            : ['Повтор №1 циклу', 'Повтор №2 циклу', 'Повтор №3 циклу', 'Повтор №4 циклу'];

        labels.forEach((lbl, i) => {
            setTimeout(() => {
                const box = document.createElement('div');
                box.className = 'step-box done';
                box.textContent = `✓ ${lbl}`;
                stepsRow.appendChild(box);
            }, i * 300);
        });
    });

    updatePreview();
}

const PRACTICE_TASKS = {
    p1: {
        validate: (ans) => ans.trim() === '20',
        successText: 'Правильно! Спочатку 4 + 6 = 10, потім 10 · 2 = 20. (+2 бали)',
        errorText: 'Невірно. Виконай команди послідовно зверху вниз: спочатку додавання, потім множення.'
    },
    p2: {
        validate: (ans) => ans.trim() === '15',
        successText: 'Чудово! Команда «додати 3» виконалась 5 разів: 5 · 3 = 15. (+2 бали)',
        errorText: 'Помилка. Порахуй, скільки балів накопичиться, якщо додати 3 п’ять разів поспіль.'
    },
    p3: {
        validate: (ans) => ans.trim() === '10',
        successText: 'Вірно! Початкове значення 2, і ще 4 рази по 2: 2 + 4 · 2 = 10 кроків. (+2 бали)',
        errorText: 'Невірно. Зверни увагу, що до початку циклу змінна «кроки» вже дорівнювала 2.'
    },
    p4: {
        validate: (ans) => ans.trim() === '6',
        successText: 'Бездоганно! У шестикутника 6 сторін і 6 кутів, тому цикл має повторитися 6 разів. (+2 бали)',
        errorText: 'Невірно. Скільки однакових сторін потрібно намалювати для шестикутника?'
    }
};

function initPracticeTasks() {
    const state = loadState();

    Object.keys(PRACTICE_TASKS).forEach(taskId => {
        const input = document.getElementById(`input-${taskId}`);
        const btn = document.getElementById(`btn-${taskId}`);
        const hintBtn = document.getElementById(`hint-btn-${taskId}`);
        const hintBox = document.getElementById(`hint-${taskId}`);
        const feedback = document.getElementById(`fb-${taskId}`);

        if (!input || !btn) return;

        if (state.practice[taskId] && state.practice[taskId].userAnswer) {
            input.value = state.practice[taskId].userAnswer;
        }
        if (state.practice[taskId] && state.practice[taskId].solved) {
            feedback.className = 'feedback-msg success';
            feedback.textContent = PRACTICE_TASKS[taskId].successText;
        }

        if (hintBtn && hintBox) {
            hintBtn.addEventListener('click', () => {
                hintBox.style.display = hintBox.style.display === 'block' ? 'none' : 'block';
            });
        }

        btn.addEventListener('click', () => {
            const current = loadState();
            const val = input.value;
            if (!val.trim()) {
                feedback.className = 'feedback-msg error';
                feedback.textContent = 'Будь ласка, введи числову відповідь перед перевіркою.';
                return;
            }

            current.practice[taskId].userAnswer = val;
            current.practice[taskId].attempts = (current.practice[taskId].attempts || 0) + 1;

            if (PRACTICE_TASKS[taskId].validate(val)) {
                current.practice[taskId].solved = true;
                feedback.className = 'feedback-msg success';
                feedback.textContent = PRACTICE_TASKS[taskId].successText;
            } else {
                feedback.className = 'feedback-msg error';
                feedback.textContent = PRACTICE_TASKS[taskId].errorText;
            }

            saveState(current);
            updateHeaderScore(current);
        });
    });
}

const SINGLE_QUESTIONS = [
    {
        id: 'q1',
        question: '1. Що таке алгоритм?',
        options: [
            'Скінченна послідовність чітких команд, виконання яких приводить до розв’язання задачі',
            'Будь-який малюнок у графічному редакторі',
            'Набір випадкових клавіш на клавіатурі',
            'Назва комп’ютерної миші'
        ],
        correct: 0
    },
    {
        id: 'q2',
        question: '2. Кого або що називають виконавцем алгоритму?',
        options: [
            'Лише вчителя інформатики',
            'Об’єкт (людину, робота, комп’ютерну програму), здатний виконати команди алгоритму',
            'Тільки підручник з математики',
            'Екран монітора'
        ],
        correct: 1
    },
    {
        id: 'q3',
        question: '3. Який алгоритм називають лінійним?',
        options: [
            'Алгоритм, у якому команди повторюються безліч разів',
            'Алгоритм, у якому всі команди виконуються послідовно одна за одною без повторень і розгалужень',
            'Алгоритм, який малює тільки прямі лінії',
            'Алгоритм без початку і кінця'
        ],
        correct: 1
    },
    {
        id: 'q4',
        question: '4. Який алгоритм називають циклічним?',
        options: [
            'Алгоритм, у якому певна послідовність команд повторюється кілька разів',
            'Алгоритм, що складається лише з однієї команди',
            'Алгоритм, у якому команди виконуються у зворотному порядку',
            'Алгоритм без виконавця'
        ],
        correct: 0
    },
    {
        id: 'q5',
        question: '5. Як називається група команд, яка повторюється під час виконання циклу?',
        options: [
            'Голова циклу',
            'Тіло циклу',
            'Хвіст програми',
            'Список виконавців'
        ],
        correct: 1
    },
    {
        id: 'q6',
        question: '6. Який приклад із життя є лінійним алгоритмом?',
        options: [
            'Приготування чаю за чіткою послідовністю кроків (закип’ятити воду → покласти пакетик → налити воду)',
            'Присідання 15 разів на уроці фізкультури',
            'Гра в хованки до темряви',
            'Читання кожної сторінки книги по колу'
        ],
        correct: 0
    },
    {
        id: 'q7',
        question: '7. Скільки разів виконається команда «Стрибнути», якщо вона розміщена всередині блоку «Повторити 7 разів»?',
        options: ['1 раз', '7 разів', '14 разів', '0 разів'],
        correct: 1
    },
    {
        id: 'q8',
        question: '8. Чому вигідно використовувати цикли у програмах?',
        options: [
            'Програма стає коротшою, зрозумілішою та легшою для редагування',
            'Комп’ютер вимикається швидше',
            'Цикли забороняють використовувати змінні',
            'Програма працює тільки без монітора'
        ],
        correct: 0
    }
];

const MATCH_QUESTIONS = [
    {
        id: 'q9',
        question: '9. Встановіть відповідність між поняттям та його поясненням:',
        left: [
            'А) Програма',
            'Б) Система команд виконавця',
            'В) Лінійний алгоритм',
            'Г) Циклічний алгоритм'
        ],
        rightOptions: [
            '1) Алгоритм, записаний мовою, зрозумілою комп’ютеру',
            '2) Послідовне виконання команд одна за одною',
            '3) Багаторазове повторення певної групи команд',
            '4) Усі команди, які вміє виконувати конкретний виконавець'
        ],
        correctIndices: [0, 3, 1, 2]
    },
    {
        id: 'q10',
        question: '10. Встановіть відповідність між життєвою ситуацією та видом алгоритму / структурою:',
        left: [
            'А) Полити 10 однакових вазонів по черзі',
            'Б) Відкрити двері ключем і зайти в клас',
            'В) Виконавець у середовищі Скретч',
            'Г) Скінченність алгоритму'
        ],
        rightOptions: [
            '1) Спрайт (наприклад, Рудий кіт)',
            '2) Алгоритм обов’язково завершується за скінченну кількість кроків',
            '3) Циклічний алгоритм (цикл з лічильником)',
            '4) Лінійний алгоритм'
        ],
        correctIndices: [2, 3, 0, 1]
    }
];

const OPEN_QUESTIONS = [
    {
        id: 'q11',
        points: 1,
        question: '11. Як одним словом називається багаторазове повторення певної послідовності команд в алгоритмі? (Введи одне слово у називному відмінку)',
        placeholder: 'Введи слово...',
        validate: (ans) => ans.trim().toLowerCase() === 'цикл',
        correctDisplay: 'цикл'
    },
    {
        id: 'q12',
        points: 1,
        question: '12. Робот виконав програму: «Повторити 4 рази: [Крок вперед; Крок вперед; Повернути праворуч]». Скільки всього кроків вперед зробив Робот? (Введи лише число)',
        placeholder: 'Введи число...',
        validate: (ans) => ans.trim() === '8',
        correctDisplay: '8 (4 повторення по 2 кроки вперед = 8 кроків)'
    }
];

function initQuizPage() {
    const singleContainer = document.getElementById('quiz-single-container');
    const matchContainer = document.getElementById('quiz-match-container');
    const openContainer = document.getElementById('quiz-open-container');
    const submitBtn = document.getElementById('quiz-submit-btn');
    const retryBtn = document.getElementById('quiz-retry-btn');
    const resultBanner = document.getElementById('quiz-result-banner');

    if (!singleContainer || !matchContainer || !openContainer) return;

    const state = loadState();

    function renderAllQuiz() {
        singleContainer.innerHTML = '';
        SINGLE_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            let optsHtml = '';

            item.options.forEach((optText, optIdx) => {
                const checked = state.quiz.single[item.id] === optIdx ? 'checked' : '';
                const disabled = state.quiz.submitted ? 'disabled' : '';
                let cls = '';
                if (state.quiz.submitted) {
                    if (optIdx === item.correct) cls = 'correct-ans';
                    else if (state.quiz.single[item.id] === optIdx) cls = 'wrong-ans';
                }
                optsHtml += `
                    <label class="quiz-option ${cls}">
                        <input type="radio" name="${item.id}" value="${optIdx}" ${checked} ${disabled}>
                        <span>${optText}</span>
                    </label>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">1 бал</span>
                </div>
                <div class="quiz-options">${optsHtml}</div>
            `;
            singleContainer.appendChild(div);
        });

        matchContainer.innerHTML = '';
        MATCH_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedArr = state.quiz.match[item.id] || [-1, -1, -1, -1];
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let rowsHtml = '';
            item.left.forEach((leftText, rowIdx) => {
                const selectedVal = savedArr[rowIdx];
                let rowCls = '';
                if (state.quiz.submitted) {
                    rowCls = (selectedVal === item.correctIndices[rowIdx]) ? 'match-ok' : 'match-bad';
                }

                let selectOptions = `<option value="-1">-- Обери відповідність --</option>`;
                item.rightOptions.forEach((rText, rIdx) => {
                    const sel = selectedVal === rIdx ? 'selected' : '';
                    selectOptions += `<option value="${rIdx}" ${sel}>${rText}</option>`;
                });

                const hintRight = state.quiz.submitted && selectedVal !== item.correctIndices[rowIdx]
                    ? `<div style="font-size:0.84rem; color:var(--success-text); margin-top:4px;">Правильно: ${item.rightOptions[item.correctIndices[rowIdx]]}</div>`
                    : '';

                rowsHtml += `
                    <div class="match-row ${rowCls}">
                        <div class="match-left">${leftText}</div>
                        <div>
                            <select class="match-select" data-qid="${item.id}" data-row="${rowIdx}" ${disabled}>
                                ${selectOptions}
                            </select>
                            ${hintRight}
                        </div>
                    </div>
                `;
            });

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">2 бали</span>
                </div>
                <div class="match-grid">${rowsHtml}</div>
            `;
            matchContainer.appendChild(div);
        });

        openContainer.innerHTML = '';
        OPEN_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedVal = state.quiz.open[item.id] || '';
            const disabled = state.quiz.submitted ? 'disabled' : '';

            let statusHtml = '';
            if (state.quiz.submitted) {
                const isOk = item.validate(savedVal);
                if (isOk) {
                    statusHtml = `<div class="feedback-msg success" style="display:block;">Правильно! (+${item.points} бал)</div>`;
                } else {
                    statusHtml = `<div class="feedback-msg error" style="display:block;">Невірно. Правильна відповідь: <strong>${item.correctDisplay}</strong></div>`;
                }
            }

            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">1 бал</span>
                </div>
                <input type="text" class="open-input" data-qid="${item.id}" value="${savedVal.replace(/"/g, '&quot;')}" placeholder="${item.placeholder}" ${disabled}>
                ${statusHtml}
            `;
            openContainer.appendChild(div);
        });

        if (state.quiz.submitted) {
            resultBanner.style.display = 'block';
            resultBanner.className = 'feedback-msg success';
            resultBanner.innerHTML = `Тестування завершено! Твій результат за тести: <strong>${state.quiz.score} з 14 балів</strong>. Переходь на 4-ту сторінку, щоб переглянути підсумковий звіт і завантажити PDF.`;
            if (submitBtn) submitBtn.style.display = 'none';
            if (retryBtn) retryBtn.style.display = 'inline-flex';
        } else {
            resultBanner.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'inline-flex';
            if (retryBtn) retryBtn.style.display = 'none';
        }
    }

    singleContainer.addEventListener('change', (e) => {
        if (e.target.type === 'radio') {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.single[e.target.name] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    matchContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('match-select')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                const qid = e.target.dataset.qid;
                const row = parseInt(e.target.dataset.row, 10);
                if (!current.quiz.match[qid]) current.quiz.match[qid] = [-1, -1, -1, -1];
                current.quiz.match[qid][row] = parseInt(e.target.value, 10);
                saveState(current);
            }
        }
    });

    openContainer.addEventListener('input', (e) => {
        if (e.target.classList.contains('open-input')) {
            const current = loadState();
            if (!current.quiz.submitted) {
                current.quiz.open[e.target.dataset.qid] = e.target.value;
                saveState(current);
            }
        }
    });

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const current = loadState();

            let singleScore = 0;
            SINGLE_QUESTIONS.forEach(q => {
                if (current.quiz.single[q.id] === q.correct) {
                    singleScore += 1;
                }
            });

            let matchScore = 0;
            MATCH_QUESTIONS.forEach(q => {
                const arr = current.quiz.match[q.id] || [-1, -1, -1, -1];
                q.correctIndices.forEach((corrIdx, idx) => {
                    if (arr[idx] === corrIdx) {
                        matchScore += 0.5;
                    }
                });
            });

            let openScore = 0;
            OPEN_QUESTIONS.forEach(q => {
                const val = current.quiz.open[q.id] || '';
                if (q.validate(val)) {
                    openScore += q.points;
                }
            });

            const totalQuizScore = Number((singleScore + matchScore + openScore).toFixed(1));
            current.quiz.score = totalQuizScore;
            current.quiz.details = { singleScore, matchScore, openScore };
            current.quiz.submitted = true;
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            const current = loadState();
            current.quiz.submitted = false;
            current.quiz.single = {};
            current.quiz.match = {};
            current.quiz.open = {};
            current.quiz.score = 0;
            current.quiz.details = {};
            saveState(current);

            Object.assign(state, current);
            renderAllQuiz();
            updateHeaderScore(current);
        });
    }

    renderAllQuiz();
}

function initReportPage() {
    const state = loadState();
    const scores = calculateScores(state);

    const setElText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setElText('rep-student-name', state.studentName || 'Не вказано (повернись на сторінку 1)');
    setElText('rep-student-class', state.studentClass || 'Не вказано');
    setElText('rep-date', new Date().toLocaleDateString('uk-UA'));
    setElText('rep-time', formatTime(state.elapsedSeconds));

    setElText('rep-practice-score', `${scores.practicePoints} / 8`);
    setElText('rep-quiz-score', `${scores.quizPoints} / 14`);
    setElText('rep-total-score', `${scores.totalPoints} / 22`);
    setElText('rep-school-grade', `${scores.schoolGrade} / 11`);

    const practiceTbody = document.getElementById('rep-practice-tbody');
    if (practiceTbody) {
        const titles = [
            'Завдання 1: Лінійний алгоритм обчислення числа',
            'Завдання 2: Цикл з лічильником (накопичення балів)',
            'Завдання 3: Цикл з початковим значенням кроків',
            'Завдання 4: Кількість повторень для шестикутника'
        ];
        practiceTbody.innerHTML = ['p1', 'p2', 'p3', 'p4'].map((key, idx) => {
            const t = state.practice[key];
            const status = t.solved ? 'Виконано правильно' : 'Не виконано';
            const pts = t.solved ? '2 / 2' : '0 / 2';
            return `<tr>
                <td>${titles[idx]}</td>
                <td><strong>${t.userAnswer || '—'}</strong></td>
                <td>${status}</td>
                <td><strong>${pts}</strong></td>
            </tr>`;
        }).join('');
    }

    const quizTbody = document.getElementById('rep-quiz-tbody');
    if (quizTbody) {
        const d = state.quiz.details || { singleScore: 0, matchScore: 0, openScore: 0 };
        const statusText = state.quiz.submitted ? 'Завершено' : 'Тести ще не здано';
        quizTbody.innerHTML = `
            <tr>
                <td>Частина А: Вибір однієї правильної відповіді (питання 1–8)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.singleScore : 0} / 8</strong></td>
            </tr>
            <tr>
                <td>Частина Б: Встановлення відповідності (питання 9–10)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.matchScore : 0} / 4</strong></td>
            </tr>
            <tr>
                <td>Частина В: Завдання з відкритою відповіддю (питання 11–12)</td>
                <td>${statusText}</td>
                <td><strong>${state.quiz.submitted ? d.openScore : 0} / 2</strong></td>
            </tr>
        `;
    }

    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            const reportElement = document.getElementById('report-printable-area');
            if (typeof html2pdf !== 'undefined') {
                const safeName = (state.studentName || 'Uchen_5klas').replace(/\s+/g, '_');
                const opt = {
                    margin:       10,
                    filename:     `Algorytmy_5klas_${safeName}.pdf`,
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                downloadPdfBtn.disabled = true;
                downloadPdfBtn.textContent = 'Формування PDF...';
                html2pdf().set(opt).from(reportElement).save().then(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                }).catch(() => {
                    downloadPdfBtn.disabled = false;
                    downloadPdfBtn.textContent = 'Завантажити звіт у PDF';
                    window.print();
                });
            } else {
                window.print();
            }
        });
    }
}
