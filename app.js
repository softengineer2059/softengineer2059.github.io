// Инициализация MAX WebApp
const MAX = window.Max || null;
if (MAX && MAX.WebApp) {
    MAX.WebApp.ready();
    MAX.WebApp.expand();
    // Опционально: подписка на кнопку "назад" в MAX
    if (MAX.WebApp.BackButton) {
        MAX.WebApp.BackButton.onClick(() => goBack());
    }
}

// === Роутинг ===
const pages = {
    mainMenu:     { el: document.getElementById('mainMenu'),     title: 'Администрация' },
    adminPage:    { el: document.getElementById('adminPage'),    title: 'Администрация' },
    villagesPage: { el: document.getElementById('villagesPage'), title: 'Сельские поселения' },
    schoolsPage:  { el: document.getElementById('schoolsPage'),  title: 'Школы района' },
    linksPage:    { el: document.getElementById('linksPage'),    title: 'Полезные ссылки' },
    zhkkhPage:    { el: document.getElementById('zhkkhPage'),    title: 'МБУ УЖКХ "Ахтынский район"' },
    gamesPage:    { el: document.getElementById('gamesPage'),    title: 'Мини-игры' }
};

let history = ['mainMenu'];

function showPage(id, pushHistory = true) {
    // Скрываем все
    Object.values(pages).forEach(p => p.el.classList.remove('active'));
    // Показываем нужную
    if (!pages[id]) return;
    pages[id].el.classList.add('active');
    document.getElementById('pageTitle').textContent = pages[id].title;

    // Кнопка "Назад"
    const backBtn = document.getElementById('backBtn');
    if (id === 'mainMenu') {
        backBtn.style.display = 'none';
        if (MAX?.WebApp?.BackButton) MAX.WebApp.BackButton.hide();
    } else {
        backBtn.style.display = 'flex';
        if (MAX?.WebApp?.BackButton) MAX.WebApp.BackButton.show();
    }

    // Скролл вверх
    window.scrollTo({ top: 0 });

    // История
    if (pushHistory && history[history.length - 1] !== id) {
        history.push(id);
    }
}

function goBack() {
    if (history.length > 1) {
        history.pop();
        showPage(history[history.length - 1], false);
    } else {
        showPage('mainMenu', false);
    }
}

document.getElementById('backBtn').addEventListener('click', goBack);

// === Главное меню: клики ===
document.querySelectorAll('.menu-card').forEach(btn => {
    btn.addEventListener('click', () => {
        const route = btn.dataset.route;
        const map = {
            admin:    'adminPage',
            villages: 'villagesPage',
            schools:  'schoolsPage',
            links:    'linksPage',
            zhkkh: 'zhkkhPage'
        };
        if (map[route]) showPage(map[route]);
    });
});

// === Заполнение данных ===
function initData() {
    // Соцсети администрации
    document.getElementById('tgLink').href = DB.adminContacts.telegram;
    document.getElementById('vkLink').href = DB.adminContacts.vk;
    document.getElementById('siteLink').href = DB.adminContacts.site;

    // Сельские поселения
    const villagesList = document.getElementById('villagesList');
    villagesList.innerHTML = '';
    DB.villages.forEach(v => {
        const a = document.createElement('a');
        a.className = 'card link-card';
        a.href = v.site;
        a.target = '_blank';
        a.innerHTML = `<span>🏘</span><div><strong>${v.name}</strong></div>`;
        villagesList.appendChild(a);
    });

    // Школы
    const schoolsList = document.getElementById('schoolsList');
    schoolsList.innerHTML = '';
    DB.schools.forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'card';
        btn.innerHTML = `<span>🏫</span><div><strong>${s.name}</strong><small>Нажмите для контактов</small></div>`;
        btn.addEventListener('click', () => openSchoolModal(s));
        schoolsList.appendChild(btn);
    });
}

// === Модальное окно ===
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');

function openModal(html) {
    modalBody.innerHTML = html;
    modal.classList.add('active');
}
function closeModal() {
    modal.classList.remove('active');
}
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// === Раздел "Администрация": чипы ===
document.querySelectorAll('.chip[data-admin]').forEach(chip => {
    chip.addEventListener('click', () => {
        const type = chip.dataset.admin;
        let html = '';

        if (type === 'address') {
            html = `<h3>📍 Адрес</h3><p>${DB.adminContacts.address}</p>`;
        } else if (type === 'phone') {
            html = `<h3>📞 Контакты</h3>
                <p>📞 Приемная: ${DB.adminContacts.phone1}</p>
                <p>📞 Телефон доверия: ${DB.adminContacts.phone2}</p>
                <p>📧 Email: <a href="mailto:${DB.adminContacts.email}">${DB.adminContacts.email}</a></p>`;
        } else if (type === 'schedule') {
            html = `<h3>🕐 График работы</h3><p>${DB.adminContacts.schedule}</p>`;
        }

        openModal(html);
    });
});

// === Раздел "УЖКХ": чипы ===
document.querySelectorAll('.chip[data-admin]').forEach(chip => {
    chip.addEventListener('click', () => {
        const type = chip.dataset.admin;
        let html = '';

        if (type === 'address') {
            html = `<h3>📍 Адрес</h3><p>${DB.zhkkhContacts.address}</p>`;
        } else if (type === 'phone') {
            html = `<h3>📞 Контакты</h3>
                <p>📧 Email: <a href="mailto:${DB.zhkkhContacts.email}">${DB.zhkkhContacts.email}</a></p>`;
        }

        openModal(html);
    });
});

// === Прием граждан ===
document.getElementById('receptionBtn').addEventListener('click', () => {
    let html = `<h3>👥 Личный прием граждан</h3>`;
    DB.receptionInfo.forEach(c => {
        html += `
            <div class="contact-block">
                <div class="contact-name">👤 ${c.name}</div>
                <div class="contact-row"><b>Должность:</b> ${c.job_title}</div>
                <div class="contact-row"><b>Телефон:</b> ${c.phone}</div>
                <div class="contact-row"><b>Email:</b> ${c.email}</div>
                <div class="contact-row"><b>Режим работы:</b> ${c.description}</div>
            </div>`;
    });
    openModal(html);
});

// === Модалка школы ===
function openSchoolModal(school) {
    const html = `
        <h3>🏫 ${school.name}</h3>
        <div class="school-links">
            <a href="${school.site}" target="_blank">🌐 Официальный сайт</a>
            <a href="${school.vk}" target="_blank">💙 ВКонтакте</a>
            <a href="${school.max}" target="_blank">⚡ MAX</a>
        </div>`;
    openModal(html);
}

// === Инициализация ===
initData();
showPage('mainMenu', false);

// Отправляем событие в MAX, что приложение готово
if (MAX?.WebApp) {
    MAX.WebApp.ready();
}



// === МИНИ-ИГРЫ ===

// Данные для игр
const GAME_DATA = {
    // Пары: село ↔ его краткая особенность/расположение
    villagesPairs: [
    { id: 'axty',   emoji: '🏘', label: 'Ахты' },
    { id: 'xnov',   emoji: '🏘', label: 'Хнов' },
    { id: 'lutkun', emoji: '🏘', label: 'Луткун' },
    { id: 'zryx',   emoji: '🏘', label: 'Зрых' },
    { id: 'kaka',   emoji: '🏘', label: 'Кака' },
    { id: 'gdym',   emoji: '🏘', label: 'Гдым' },
    { id: 'jaba',   emoji: '🏘', label: 'Джаба' },
    { id: 'kaluk',   emoji: '🏘', label: 'Калук' },
    { id: 'smugul',   emoji: '🏘', label: 'Смугул' },
    { id: 'fiy',   emoji: '🏘', label: 'Фий' },
    { id: 'uhul',   emoji: '🏘', label: 'Ухул' },
    { id: 'hrug',   emoji: '🏘', label: 'Хрюг' },
    { id: 'yalak',   emoji: '🏘', label: 'Ялак' }
    ],

    // Судоку: базовая решённая сетка (валидная)
    sudokuSolution: [
        5,3,4,6,7,8,9,1,2,
        6,7,2,1,9,5,3,4,8,
        1,9,8,3,4,2,5,6,7,
        8,5,9,7,6,1,4,2,3,
        4,2,6,8,5,3,7,9,1,
        7,1,3,9,2,4,8,5,6,
        9,6,1,5,3,7,2,8,4,
        2,8,7,4,1,9,6,3,5,
        3,4,5,2,8,6,1,7,9
    ],
    // Сколько клеток оставить открытыми (чем больше — тем легче)
    sudokuDifficulty: {
        easy:   { label: 'Лёгкий',  keep: 45 },
        medium: { label: 'Средний', keep: 36 },
        hard:   { label: 'Сложный', keep: 28 }
    },

    // Наборы символов для пятнашек
    digitSets: {
        arabic: {
            label: 'Арабские',
            tiles: ['1', '2', '3', '4', '5', '6', '7', '8']
        },
        roman: {
            label: 'Римские',
            tiles: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
        },
        eastern: {
            label: 'Восточно-арабские',
            tiles: ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨']
        }
    }

};

let currentGame = null; // 'villages' | 'schools' | 'symbols'

// Открытие раздела игр
document.querySelectorAll('.menu-card').forEach(btn => {
    if (btn.dataset.route === 'games') {
        btn.addEventListener('click', () => {
            showPage('gamesPage');
            resetGameContainer();
        });
    }
});

// Клик по карточке игры
document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
        const game = card.dataset.game;
        currentGame = game;
        document.getElementById('gamesList').style.display = 'none';
        const container = document.getElementById('gameContainer');
        container.style.display = 'block';

        if (game === 'villages') startVillagesGame(container);
        else if (game === 'sudoku') startSudokuGame(container);
        else if (game === 'symbols') startSymbolsGame(container);
    });
});

function resetGameContainer() {
    const container = document.getElementById('gameContainer');
    container.style.display = 'none';
    container.innerHTML = '';
    document.getElementById('gamesList').style.display = 'flex';
    currentGame = null;
}

// Кнопка "Назад" в разделе игр: если открыта игра — вернуться к списку
const originalGoBack = goBack;
goBack = function() {
    if (currentGame) {
        resetGameContainer();
        return;
    }
    originalGoBack();
};
// переназначаем обработчик кнопки назад
document.getElementById('backBtn').removeEventListener('click', originalGoBack);
document.getElementById('backBtn').addEventListener('click', goBack);

// --- ИГРА 1: Найди пару (сёла) ---
function startVillagesGame(container) {
    const pairs = GAME_DATA.villagesPairs;
    // создаём карточки: 6 пар = 12 карточек
    let cards = [];
    pairs.forEach(p => {
        cards.push({ pairId: p.id, type: 'name', text: p.label });
        cards.push({ pairId: p.id, type: 'fact', text: p.label });
    });
    // перемешиваем
    cards = shuffle(cards);

    let flipped = [];
    let matched = 0;
    let locked = false;
    const totalPairs = pairs.length;

    container.innerHTML = `
        <h3>🏘 Найди пару: сёла района</h3>
        <p class="game-desc">Открывай по две карточки за ход.</p>
        <div class="match-grid" id="matchGrid"></div>
        <div class="game-status" id="matchStatus">Найдено пар: 0 / ${totalPairs}</div>
        <button class="game-restart" id="restartVillages">🔄 Начать заново</button>
    `;

    const grid = container.querySelector('#matchGrid');
    const status = container.querySelector('#matchStatus');

    function render() {
        grid.innerHTML = '';
        cards.forEach((c, i) => {
            const el = document.createElement('div');
            el.className = 'match-card';
            if (c.matched) el.classList.add('matched');
            if (c.flipped) el.classList.add('flipped');
            el.innerHTML = c.flipped || c.matched
                ? `<span class="match-emoji"></span><span>${c.text}</span>`
                : `<span class="match-emoji">❓</span>`;
            if (!c.matched) {
                el.addEventListener('click', () => onCardClick(i));
            }
            grid.appendChild(el);
        });
    }

    function onCardClick(i) {
        if (locked) return;
        const c = cards[i];
        if (c.matched || c.flipped) return;
        c.flipped = true;
        flipped.push(i);
        render();

        if (flipped.length === 2) {
            locked = true;
            const [i1, i2] = flipped;
            const c1 = cards[i1], c2 = cards[i2];
            if (c1.pairId === c2.pairId && c1.type !== c2.type) {
                // пара найдена
                c1.matched = true; c2.matched = true;
                matched++;
                flipped = [];
                locked = false;
                render();
                status.textContent = `Найдено пар: ${matched} / ${totalPairs}`;
                if (matched === totalPairs) {
                    status.textContent = '🎉 Победа! Все пары найдены!';
                    status.className = 'game-status win';
                }
            } else {
                // не совпало — скрываем через задержку
                setTimeout(() => {
                    c1.flipped = false; c2.flipped = false;
                    flipped = [];
                    locked = false;
                    render();
                }, 800);
            }
        }
    }

    render();

    container.querySelector('#restartVillages').addEventListener('click', () => {
        startVillagesGame(container);
    });
}

// --- ИГРА 2: Судоку ---
let sudokuDifficulty = 'medium';

function startSudokuGame(container, keepDiff = true) {
    if (!keepDiff) sudokuDifficulty = 'medium';
    const solution = GAME_DATA.sudokuSolution;
    const diffs = GAME_DATA.sudokuDifficulty;
    const keep = diffs[sudokuDifficulty].keep;

    // Генерируем пазл: случайно оставляем keep клеток
    // (перемешиваем индексы и обнуляем остальные)
    const indices = shuffle([...Array(81).keys()]);
    const puzzle = [...solution];
    for (let i = keep; i < 81; i++) puzzle[indices[i]] = 0;

    // Текущее состояние игрока
    let board = [...puzzle];
    // Какие клетки изначально даны (не редактируются)
    const fixed = puzzle.map(v => v !== 0);

    // Кнопки сложности
    const diffButtons = Object.entries(diffs).map(([key, d]) => `
        <button class="sudoku-diff-btn ${key === sudokuDifficulty ? 'active' : ''}" data-diff="${key}">
            ${d.label}
        </button>
    `).join('');

    container.innerHTML = `
        <h3>🔢 Судоку</h3>
        <p class="game-desc">Заполни пустые клетки цифрами 1–9 так, чтобы в каждой строке, столбце и блоке 3×3 цифры не повторялись.</p>
        <div class="sudoku-diff-switch" id="sudokuDiffSwitch">${diffButtons}</div>
        <div class="sudoku-board" id="sudokuBoard"></div>
        <div class="game-status" id="sudokuStatus"></div>
        <button class="game-restart" id="restartSudoku">🔄 Начать заново</button>
    `;

    const boardEl = container.querySelector('#sudokuBoard');
    const statusEl = container.querySelector('#sudokuStatus');
    let selected = null; // индекс выбранной клетки

    function isSolved() {
        return board.every((v, i) => v === solution[i]);
    }

    function hasConflicts() {
        // проверяем строки, столбцы и блоки на дубликаты (0 = пусто, игнорируем)
        const checkGroup = (indices) => {
            const seen = new Set();
            for (const i of indices) {
                const v = board[i];
                if (v === 0) continue;
                if (seen.has(v)) return true;
                seen.add(v);
            }
            return false;
        };
        // строки
        for (let r = 0; r < 9; r++) {
            if (checkGroup([...Array(9).keys()].map(c => r * 9 + c))) return true;
        }
        // столбцы
        for (let c = 0; c < 9; c++) {
            if (checkGroup([...Array(9).keys()].map(r => r * 9 + c))) return true;
        }
        // блоки 3×3
        for (let br = 0; br < 3; br++) {
            for (let bc = 0; bc < 3; bc++) {
                const idxs = [];
                for (let r = 0; r < 3; r++) {
                    for (let c = 0; c < 3; c++) {
                        idxs.push((br * 3 + r) * 9 + (bc * 3 + c));
                    }
                }
                if (checkGroup(idxs)) return true;
            }
        }
        return false;
    }

    function render() {
        boardEl.innerHTML = '';
        board.forEach((val, idx) => {
            const cell = document.createElement('div');
            cell.className = 'sudoku-cell';
            if (fixed[idx]) cell.classList.add('fixed');
            if (selected === idx) cell.classList.add('selected');
            if (val !== 0 && !fixed[idx] && val !== solution[idx]) {
                cell.classList.add('wrong');
            }
            // подсветка строки/столбца/блока выбранной клетки
            if (selected !== null) {
                const sr = Math.floor(selected / 9), sc = selected % 9;
                const r = Math.floor(idx / 9), c = idx % 9;
                if (r === sr || c === sc ||
                    (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3))) {
                    cell.classList.add('highlight');
                }
            }
            // утолщённые границы блоков 3×3
            const r = Math.floor(idx / 9), c = idx % 9;
            if (c === 2 || c === 5) cell.classList.add('border-right');
            if (r === 2 || r === 5) cell.classList.add('border-bottom');

            cell.textContent = val === 0 ? '' : val;
            cell.addEventListener('click', () => onCellClick(idx));
            boardEl.appendChild(cell);
        });

        if (isSolved()) {
            statusEl.textContent = '🎉 Победа! Судоку решено верно!';
            statusEl.className = 'game-status win';
        } else if (hasConflicts()) {
            statusEl.textContent = '⚠️ Есть конфликты: цифры повторяются';
            statusEl.className = 'game-status lose';
        } else {
            statusEl.textContent = '';
            statusEl.className = 'game-status';
        }
    }

    function onCellClick(idx) {
        if (fixed[idx]) return; // данные клетки не редактируются
        selected = idx;
        render();
    }

    // Ввод цифры с физической клавиатуры
    function onKeyDown(e) {
        if (selected === null) return;
        if (e.key >= '1' && e.key <= '9') {
            board[selected] = parseInt(e.key, 10);
            render();
        } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
            board[selected] = 0;
            render();
        } else if (e.key === 'ArrowUp' && selected >= 9) { selected -= 9; render(); }
        else if (e.key === 'ArrowDown' && selected < 72) { selected += 9; render(); }
        else if (e.key === 'ArrowLeft' && selected % 9 !== 0) { selected -= 1; render(); }
        else if (e.key === 'ArrowRight' && selected % 9 !== 8) { selected += 1; render(); }
    }

    // Экранная цифровая панель (для мобильных, где нет клавиатуры)
    const pad = document.createElement('div');
    pad.className = 'sudoku-pad';
    for (let n = 1; n <= 9; n++) {
        const b = document.createElement('button');
        b.className = 'sudoku-pad-btn';
        b.textContent = n;
        b.addEventListener('click', () => {
            if (selected === null) return;
            board[selected] = n;
            render();
        });
        pad.appendChild(b);
    }
    const erase = document.createElement('button');
    erase.className = 'sudoku-pad-btn erase';
    erase.textContent = '⌫';
    erase.addEventListener('click', () => {
        if (selected === null) return;
        board[selected] = 0;
        render();
    });
    pad.appendChild(erase);
    boardEl.after(pad);

    // Переключение сложности (перезапуск)
    container.querySelector('#sudokuDiffSwitch').addEventListener('click', (e) => {
        const btn = e.target.closest('.sudoku-diff-btn');
        if (!btn) return;
        const newDiff = btn.dataset.diff;
        if (newDiff === sudokuDifficulty) return;
        sudokuDifficulty = newDiff;
        startSudokuGame(container, true);
    });

    document.addEventListener('keydown', onKeyDown);
    // сохраняем ссылку, чтобы снять обработчик при рестарте
    container._sudokuKeyHandler = onKeyDown;

    render();

    container.querySelector('#restartSudoku').addEventListener('click', () => {
        document.removeEventListener('keydown', container._sudokuKeyHandler);
        startSudokuGame(container, true);
    });
}

// --- ИГРА 3: Пятнашки (памятники ВОВ) ---
let puzzleTileSet = 'arabic';

function startSymbolsGame(container, keepSet = true) {
    if (!keepSet) puzzleTileSet = 'arabic';
    const sets = GAME_DATA.digitSets;

    const SIZE = 3;
    const TOTAL = SIZE * SIZE;
    const goal = [...Array(TOTAL - 1).keys()].map(x => x + 1).concat(0);
    let board = shufflePuzzle(goal, 60);

    const setButtons = Object.entries(sets).map(([key, s]) => `
        <button class="tile-set-btn ${key === puzzleTileSet ? 'active' : ''}" data-set="${key}">
            ${s.label}
        </button>
    `).join('');

    container.innerHTML = `
        <h3>Собери плитки по порядку (1–8)</h3>
        <p class="game-desc">Собери плитки по порядку (1–8), передвигая их на пустую клетку.</p>
        <div class="tile-set-switch" id="tileSetSwitch">${setButtons}</div>
        <div class="puzzle-info" id="puzzleInfo">Ходов: 0</div>
        <div class="puzzle-board" id="puzzleBoard" style="grid-template-columns: repeat(${SIZE}, 1fr);"></div>
        <div class="game-status" id="puzzleStatus"></div>
        <button class="game-restart" id="restartPuzzle">🔄 Начать заново</button>
    `;

    const boardEl = container.querySelector('#puzzleBoard');
    const infoEl = container.querySelector('#puzzleInfo');
    const statusEl = container.querySelector('#puzzleStatus');
    let moves = 0;

    function isSolved() {
        return board.every((v, i) => v === goal[i]);
    }

    function render() {
        // берём актуальный набор при каждой перерисовке
        const emojis = sets[puzzleTileSet].tiles;
        boardEl.innerHTML = '';
        board.forEach((val, idx) => {
            const cell = document.createElement('div');
            cell.className = 'puzzle-cell';
            if (val === 0) {
                cell.classList.add('empty');
            } else {
                cell.textContent = emojis[val - 1] || val;
                if (val === goal[idx]) cell.classList.add('correct-pos');
                cell.addEventListener('click', () => onTileClick(idx));
            }
            boardEl.appendChild(cell);
        });
        infoEl.textContent = `Ходов: ${moves}`;
        if (isSolved()) {
            statusEl.textContent = `🎉 Победа! Собрано за ${moves} ходов!`;
            statusEl.className = 'game-status win';
        } else {
            statusEl.textContent = '';
            statusEl.className = 'game-status';
        }
    }

    function onTileClick(idx) {
        if (isSolved()) return;
        const emptyIdx = board.indexOf(0);
        if (!isAdjacent(idx, emptyIdx)) return;
        [board[idx], board[emptyIdx]] = [board[emptyIdx], board[idx]];
        moves++;
        render();
    }

    function isAdjacent(a, b) {
        const ar = Math.floor(a / SIZE), ac = a % SIZE;
        const br = Math.floor(b / SIZE), bc = b % SIZE;
        return (Math.abs(ar - br) + Math.abs(ac - bc)) === 1;
    }

    // Переключение набора — просто меняем состояние и перерисовываем
    container.querySelector('#tileSetSwitch').addEventListener('click', (e) => {
        const btn = e.target.closest('.tile-set-btn');
        if (!btn) return;
        const newSet = btn.dataset.set;
        if (newSet === puzzleTileSet) return;
        puzzleTileSet = newSet;
        container.querySelectorAll('.tile-set-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.set === newSet);
        });
        render(); // теперь render() сам возьмёт новый набор
    });

    render();

    container.querySelector('#restartPuzzle').addEventListener('click', () => {
        startSymbolsGame(container, true);
    });
}

// --- Вспомогательные функции ---
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

// Перемешивание пятнашек случайными ходами (гарантирует решаемость)
function shufflePuzzle(start, steps) {
    const SIZE = 3;
    let b = [...start];
    const emptyIdx = () => b.indexOf(0);
    for (let s = 0; s < steps; s++) {
        const e = emptyIdx();
        const neighbors = [];
        const r = Math.floor(e / SIZE), c = e % SIZE;
        if (r > 0) neighbors.push(e - SIZE);
        if (r < SIZE - 1) neighbors.push(e + SIZE);
        if (c > 0) neighbors.push(e - 1);
        if (c < SIZE - 1) neighbors.push(e + 1);
        const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
        [b[e], b[pick]] = [b[pick], b[e]];
    }
    // если случайно собралось — перемешаем ещё
    if (b.every((v, i) => v === start[i])) return shufflePuzzle(start, steps);
    return b;
}
