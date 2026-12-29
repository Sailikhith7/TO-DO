/* ============================================================
   Mandala Chart — Interactive 9×9 Goal Grid Logic
   Zero dependencies, works both over http:// and file://
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'mandala_chart_studio_v1';
  const MAX_HISTORY = 60;

  // Mapping of the 8 surrounding positions inside any 3×3 block (skipping center index 4)
  // Block/pillar indices 0..7 map to grid positions:
  // [0][1][2]
  // [3][C][4]
  // [5][6][7]
  const OUTER_POSITIONS = [0, 1, 2, 3, 5, 6, 7, 8]; // cell slot (0..8) for pillar 0..7
  const SLOT_TO_PILLAR = { 0: 0, 1: 1, 2: 2, 3: 3, 5: 4, 6: 5, 7: 6, 8: 7 };
  const PILLAR_LABELS = ['Top-Left', 'Top', 'Top-Right', 'Left', 'Right', 'Bottom-Left', 'Bottom', 'Bottom-Right'];

  // Subtle muted colors for Canvas PNG export (light theme)
  const EXPORT_PALETTE = [
    { bg: '#f7ece8', cell: '#fdf9f7', accent: '#a44d37', border: '#e3c6bc' },
    { bg: '#f6efe0', cell: '#fdfbf5', accent: '#94651c', border: '#e4d3af' },
    { bg: '#e7f1ea', cell: '#f7fbf8', accent: '#336b49', border: '#bed7c5' },
    { bg: '#e6f0f2', cell: '#f6fafb', accent: '#27606c', border: '#bad6dc' },
    { bg: '#e8ecf5', cell: '#f7f9fc', accent: '#3a538a', border: '#c1cce4' },
    { bg: '#efeaf5', cell: '#faf8fc', accent: '#5f4380', border: '#d2c4e1' },
    { bg: '#f5e9ee', cell: '#fcf7f9', accent: '#8e3f61', border: '#dfbfcd' },
    { bg: '#eceee8', cell: '#f8f9f6', accent: '#4e5d42', border: '#c9cfc2' },
  ];

  /* ------------------------------------------------------------
     Starter Templates
     ------------------------------------------------------------ */
  const TEMPLATES = [
    {
      id: 'balanced-life',
      tag: 'Popular',
      name: 'Balanced Year',
      description: 'A realistic 2027 personal growth blueprint across health, career, craft, and relationships.',
      data: {
        title: 'Balanced Year 2027',
        goal: 'Live a focused, healthy & creative year',
        pillars: [
          {
            text: 'Health & Energy',
            actions: [
              'Sleep 7.5+ hrs on weeknights',
              'Strength train 3× per week',
              'Walk 8,000 steps daily',
              'Drink 2L water every day',
              'Annual checkup & bloodwork',
              'Cook whole meals 5 days/wk',
              'Stretch 10 min after waking',
              'No screens 45 min before bed',
            ],
          },
          {
            text: 'Career & Craft',
            actions: [
              'Ship 1 flagship project',
              'Deep work 2 hrs each morning',
              'Ask for feedback quarterly',
              'Mentor 1 junior teammate',
              'Automate 1 recurring task',
              'Document key learnings weekly',
              'Update portfolio & resume',
              'Attend 2 industry talks',
            ],
          },
          {
            text: 'Learning',
            actions: [
              'Read 12 non-fiction books',
              'Complete 1 focused course',
              'Practice writing 3× weekly',
              'Keep a concise notes vault',
              'Learn 1 new tool deeply',
              'Summarize every book read',
              'Teach what I learn monthly',
              'Listen to 1 thoughtful podcast/wk',
            ],
          },
          {
            text: 'Finances',
            actions: [
              'Build 6-mo emergency fund',
              'Automate monthly investments',
              'Review spending every 1st',
              'Cancel unused subscriptions',
              'Increase savings rate by 3%',
              'Track net worth quarterly',
              'Plan big purchases 30 days ahead',
              'Read 1 personal finance book',
            ],
          },
          {
            text: 'Relationships',
            actions: [
              'Call family every Sunday',
              'Plan 1 friend dinner monthly',
              'Send thank-you notes freely',
              'Remember key birthdays',
              'Device-free meals together',
              'Reconnect with 3 old friends',
              'Listen without rushing',
              'Plan 1 weekend trip together',
            ],
          },
          {
            text: 'Mind & Calm',
            actions: [
              'Meditate 10 min each morning',
              'Sunday 20-min weekly review',
              'Journal 3 lines at night',
              'Digital detox 1 Sunday/mo',
              'Spend 2 hrs outdoors weekly',
              'Declutter desk every Friday',
              'Say no to low-value meetings',
              'Practice daily gratitude',
            ],
          },
          {
            text: 'Creativity',
            actions: [
              'Start 1 side project for fun',
              'Keep a quick idea capture log',
              'Visit a museum or gallery',
              'Try a new recipe every week',
              'Share 1 rough draft monthly',
              'Take photos on city walks',
              'Block 2 hrs/wk for play',
              'Build something with hands',
            ],
          },
          {
            text: 'Environment',
            actions: [
              'Upgrade desk chair & lighting',
              'Donate unused clothes twice',
              'Organize phone home screen',
              'Keep entryway clear daily',
              'Add 2 easy indoor plants',
              'Set up calm reading corner',
              'Back up photos & files monthly',
              'Simplify morning routine',
            ],
          },
        ],
      },
    },
    {
      id: 'skill-mastery',
      tag: 'Inspired by Ohtani',
      name: 'Master a New Skill',
      description: 'Structured for ambitious skill-building: fundamentals, practice, feedback, and mindset.',
      data: {
        title: 'Skill Mastery Plan',
        goal: 'Reach confident mastery in my target skill',
        pillars: [
          {
            text: 'Fundamentals',
            actions: [
              'List the 5 core principles',
              'Study master examples daily',
              'Drill basics 20 min/day',
              'Eliminate 1 bad habit',
              'Build a clean reference sheet',
              'Record baseline attempt #1',
              'Review fundamentals weekly',
              'Simplify complex steps',
            ],
          },
          {
            text: 'Daily Practice',
            actions: [
              'Protect a fixed practice slot',
              'Use a 45-min focused timer',
              'Practice even on busy days',
              'Track streak visually',
              'Warm up before hard reps',
              'End sessions with next step',
              'Remove phone from workspace',
              'Log 1 takeaway per session',
            ],
          },
          {
            text: 'Feedback Loops',
            actions: [
              'Share work with a peer',
              'Review recordings objectively',
              'Find 1 mentor or coach',
              'Keep a mistake journal',
              'Test under real pressure',
              'Compare monthly progress',
              'Ask specific critique questions',
              'Iterate within 48 hours',
            ],
          },
          {
            text: 'Resources',
            actions: [
              'Pick 1 primary textbook/course',
              'Follow 3 credible practitioners',
              'Archive best tutorials only',
              'Stop hoarding extra guides',
              'Invest in one reliable tool',
              'Join 1 active community',
              'Bookmark unsolved problems',
              'Build a personal playbook',
            ],
          },
          {
            text: 'Projects',
            actions: [
              'Finish 4 tiny mini-projects',
              'Build 1 capstone showcase',
              'Ship before feeling ready',
              'Replicate a favorite piece',
              'Remix with your own twist',
              'Write a short case study',
              'Publish results publicly',
              'Set clear project deadlines',
            ],
          },
          {
            text: 'Energy & Focus',
            actions: [
              'Sleep well before practice',
              'Take short breaks every hour',
              'Hydrate before starting',
              'Avoid multitasking sessions',
              'Take 1 full rest day/week',
              'Walk when feeling stuck',
              'Limit social scroll pre-work',
              'Keep practice space ready',
            ],
          },
          {
            text: 'Mindset',
            actions: [
              'Embrace awkward early work',
              'Focus on systems over hype',
              'Compare only to past self',
              'Celebrate small breakthroughs',
              'Stay curious after errors',
              'Reframe plateaus as growth',
              'Commit for 90 days straight',
              'Visualize the finished level',
            ],
          },
          {
            text: 'Teaching & Output',
            actions: [
              'Explain concepts simply',
              'Answer 1 beginner question/wk',
              'Write 1 concise summary post',
              'Create a handy checklist',
              'Host a casual mini-demo',
              'Collect FAQs you overcame',
              'Mentor someone behind you',
              'Review growth at day 90',
            ],
          },
        ],
      },
    },
    {
      id: 'startup-launch',
      tag: 'Builder',
      name: 'Launch a Product',
      description: 'Go from idea to first paying users across product, design, growth, and execution.',
      data: {
        title: 'Product Launch Roadmap',
        goal: 'Launch v1 & reach 100 happy users',
        pillars: [
          {
            text: 'User Research',
            actions: [
              'Interview 15 target users',
              'List top 3 recurring pains',
              'Audit 5 direct competitors',
              'Define clear ideal persona',
              'Map current user workaround',
              'Validate willingness to pay',
              'Test landing page headline',
              'Capture exact user quotes',
            ],
          },
          {
            text: 'Core Product',
            actions: [
              'Scope ruthless MVP features',
              'Ship core workflow end-to-end',
              'Fix top 5 onboarding bugs',
              'Make first value < 60 sec',
              'Set up analytics & errors',
              'Add simple feedback button',
              'Write automated smoke tests',
              'Keep uptime reliable',
            ],
          },
          {
            text: 'Design & UX',
            actions: [
              'Clean visual hierarchy',
              'Mobile-responsive layout',
              'Friendly empty states',
              'Fast page load speed',
              'Accessible contrast & keys',
              'Clear pricing comparison',
              'Tight copy, zero jargon',
              '5-user usability test',
            ],
          },
          {
            text: 'Distribution',
            actions: [
              'Build waitlist email list',
              'Write launch story thread',
              'Post in 3 niche communities',
              'Record 60-sec demo video',
              'Reach out to 20 warm leads',
              'Prepare Product Hunt assets',
              'Write 4 helpful SEO guides',
              'Partner with 2 newsletters',
            ],
          },
          {
            text: 'Pricing & Revenue',
            actions: [
              'Set simple 2-tier pricing',
              'Connect payment checkout',
              'Define free vs paid boundary',
              'Offer early-bird founding rate',
              'Automate receipts & billing',
              'Track conversion funnel',
              'Follow up on failed payments',
              'Target first 10 paying users',
            ],
          },
          {
            text: 'Customer Love',
            actions: [
              'Welcome every new signup',
              'Reply to support < 4 hours',
              'Ship 1 requested quick win',
              'Collect 5 real testimonials',
              'Write concise help docs',
              'Check in with churned users',
              'Send changelog every month',
              'Reward referrals warmly',
            ],
          },
          {
            text: 'Execution Rhythm',
            actions: [
              'Set 1 weekly shipping goal',
              'Daily 3-priority standup',
              'Block deep build mornings',
              'Cut scope before deadlines',
              'Demo progress every Friday',
              'Track 3 north-star metrics',
              'Keep backlog tidy & ranked',
              'Celebrate launch milestone',
            ],
          },
          {
            text: 'Legal & Ops',
            actions: [
              'Register domain & email',
              'Add privacy policy & terms',
              'Separate project finances',
              'Automate database backups',
              'Secure API keys & secrets',
              'Set up status monitoring',
              'Document deploy checklist',
              'Plan post-launch week 1',
            ],
          },
        ],
      },
    },
    {
      id: 'blank',
      tag: 'Fresh Start',
      name: 'Blank Mandala Chart',
      description: 'An empty 9×9 canvas ready for your own main goal, 8 pillars, and 64 action items.',
      data: null,
    },
  ];

  /* ------------------------------------------------------------
     State Helpers
     ------------------------------------------------------------ */
  function uid() {
    return 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function makeCell(text = '') {
    return { text, done: false, notes: '', due: '', todos: [] };
  }

  function ensureTodos(cell) {
    if (!cell) return [];
    if (!Array.isArray(cell.todos)) cell.todos = [];
    return cell.todos;
  }

  function countTodos(cell) {
    const list = ensureTodos(cell);
    let done = 0;
    for (let i = 0; i < list.length; i++) {
      if (list[i].done) done++;
    }
    return { done, total: list.length };
  }

  function createBlankChart(title = 'Untitled Chart') {
    const pillars = [];
    for (let p = 0; p < 8; p++) {
      pillars.push({
        goal: makeCell(''),
        actions: Array.from({ length: 8 }, () => makeCell('')),
      });
    }
    return {
      id: uid(),
      title,
      updatedAt: Date.now(),
      center: makeCell(''),
      pillars,
    };
  }

  function createChartFromTemplate(tpl) {
    if (!tpl.data) return createBlankChart('Untitled Chart');
    const chart = createBlankChart(tpl.data.title);
    chart.center = makeCell(tpl.data.goal);
    tpl.data.pillars.forEach((p, idx) => {
      if (idx < 8) {
        chart.pillars[idx].goal = makeCell(p.text);
        p.actions.forEach((a, aIdx) => {
          if (aIdx < 8) chart.pillars[idx].actions[aIdx] = makeCell(a);
        });
      }
    });
    return chart;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getCellRef(chart, ref) {
    if (!ref) return null;
    if (ref.kind === 'center') return chart.center;
    if (ref.kind === 'pillar') return chart.pillars[ref.p].goal;
    if (ref.kind === 'action') return chart.pillars[ref.p].actions[ref.a];
    return null;
  }

  function refKey(ref) {
    if (ref.kind === 'center') return 'center';
    if (ref.kind === 'pillar') return `p${ref.p}`;
    return `p${ref.p}a${ref.a}`;
  }

  function countProgress(chart) {
    let done = 0;
    let filled = 0;
    chart.pillars.forEach((p) => {
      p.actions.forEach((a) => {
        if (a.text.trim()) filled++;
        if (a.done) done++;
      });
    });
    return { done, filled, total: 64 };
  }

  function countPillarProgress(chart, pIdx) {
    let done = 0;
    let filled = 0;
    chart.pillars[pIdx].actions.forEach((a) => {
      if (a.text.trim()) filled++;
      if (a.done) done++;
    });
    return { done, filled };
  }

  /* ------------------------------------------------------------
     App State
     ------------------------------------------------------------ */
  let state = {
    charts: [],
    activeChartId: null,
    theme: 'light',
    showColors: true,
    viewMode: 'grid', // 'grid' | 'focus'
    focusedBlock: 4, // 0..8 grid slot (4 = center 3×3 block)
    calendarPref: { year: null, month: null }, // sticky month (0-11) & year
    tasksPanelOpen: false, // side-by-side All Tasks panel beside 9×9 grid
  };

  let undoStack = [];
  let redoStack = [];
  let activeInspectorRef = null;
  let activePageRef = null; // null = Mandala grid, or { kind: 'pillar', p } | { kind: 'action', p, a }
  let todoFilter = 'all'; // 'all' | 'active' | 'completed'
  let allTasksFilter = 'all'; // 'all' | 'active' | 'completed'
  let todoNewDueIso = ''; // ISO YYYY-MM-DD value for the Add Task date picker
  let activeCalendarTarget = null; // { anchorEl, getIso, onSelect }
  let lastHistoryStamp = 0;
  let promptCallback = null;
  let toastTimer = null;
  let saveTimer = null;

  // Map DOM coordinates (row 0..8, col 0..8) to textareas for arrow-key nav
  const inputMatrix = Array.from({ length: 9 }, () => Array(9).fill(null));
  // Keep track of mirrored elements for live two-way sync without losing focus
  const cellElementsByKey = new Map();

  /* ------------------------------------------------------------
     DOM References
     ------------------------------------------------------------ */
  const el = {
    boardView: document.getElementById('boardView'),
    board: document.getElementById('mandalaBoard'),
    allTasksBtn: document.getElementById('allTasksBtn'),
    allTasksBtnCount: document.getElementById('allTasksBtnCount'),
    allTasksPanel: document.getElementById('allTasksPanel'),
    closeAllTasksBtn: document.getElementById('closeAllTasksBtn'),
    atpSubtitle: document.getElementById('atpSubtitle'),
    atpCountAll: document.getElementById('atpCountAll'),
    atpCountActive: document.getElementById('atpCountActive'),
    atpCountDone: document.getElementById('atpCountDone'),
    atpListWrap: document.getElementById('atpListWrap'),
    atpEmpty: document.getElementById('atpEmpty'),
    atpEmptyTitle: document.getElementById('atpEmptyTitle'),
    atpEmptyDesc: document.getElementById('atpEmptyDesc'),
    todoPageView: document.getElementById('todoPageView'),
    todoBackBtn: document.getElementById('todoBackBtn'),
    todoBreadcrumbs: document.getElementById('todoBreadcrumbs'),
    todoPillarBadge: document.getElementById('todoPillarBadge'),
    todoPillarBadgeText: document.getElementById('todoPillarBadgeText'),
    todoToggleDoneBtn: document.getElementById('todoToggleDoneBtn'),
    todoToggleDoneLabel: document.getElementById('todoToggleDoneLabel'),
    todoFocusBlockBtn: document.getElementById('todoFocusBlockBtn'),
    todoPageTitle: document.getElementById('todoPageTitle'),
    todoProgressBar: document.getElementById('todoProgressBar'),
    todoProgressText: document.getElementById('todoProgressText'),
    todoPageDue: document.getElementById('todoPageDue'),
    todoPageDueBtn: document.getElementById('todoPageDueBtn'),
    pillarSubpartsSection: document.getElementById('pillarSubpartsSection'),
    pillarSubpartsCount: document.getElementById('pillarSubpartsCount'),
    pillarSubpartsGrid: document.getElementById('pillarSubpartsGrid'),
    todoAddForm: document.getElementById('todoAddForm'),
    todoNewInput: document.getElementById('todoNewInput'),
    todoNewDue: document.getElementById('todoNewDue'),
    todoNewDueBtn: document.getElementById('todoNewDueBtn'),
    calendarPopover: document.getElementById('calendarPopover'),
    calPrevMonth: document.getElementById('calPrevMonth'),
    calNextMonth: document.getElementById('calNextMonth'),
    calMonthSelect: document.getElementById('calMonthSelect'),
    calYearSelect: document.getElementById('calYearSelect'),
    calDaysGrid: document.getElementById('calDaysGrid'),
    calClearBtn: document.getElementById('calClearBtn'),
    calTodayBtn: document.getElementById('calTodayBtn'),
    calStickyHint: document.getElementById('calStickyHint'),
    todoList: document.getElementById('todoList'),
    todoEmpty: document.getElementById('todoEmpty'),
    todoEmptyTitle: document.getElementById('todoEmptyTitle'),
    todoEmptyDesc: document.getElementById('todoEmptyDesc'),
    todoFooterBar: document.getElementById('todoFooterBar'),
    todoRemainingText: document.getElementById('todoRemainingText'),
    todoClearCompletedBtn: document.getElementById('todoClearCompletedBtn'),
    todoPageNotes: document.getElementById('todoPageNotes'),
    countAll: document.getElementById('countAll'),
    countActive: document.getElementById('countActive'),
    countDone: document.getElementById('countDone'),
    chartTitleDisplay: document.getElementById('chartTitleDisplay'),
    chartMenuBtn: document.getElementById('chartMenuBtn'),
    chartMenu: document.getElementById('chartMenu'),
    chartList: document.getElementById('chartList'),
    saveStatus: document.getElementById('saveStatus'),
    overallProgressBar: document.getElementById('overallProgressBar'),
    overallProgressText: document.getElementById('overallProgressText'),
    viewGridBtn: document.getElementById('viewGridBtn'),
    viewFocusBtn: document.getElementById('viewFocusBtn'),
    focusBar: document.getElementById('focusBar'),
    focusBadge: document.getElementById('focusBadge'),
    focusTitle: document.getElementById('focusTitle'),
    backToGridBtn: document.getElementById('backToGridBtn'),
    minimap: document.getElementById('minimap'),
    undoBtn: document.getElementById('undoBtn'),
    redoBtn: document.getElementById('redoBtn'),
    toggleColorsBtn: document.getElementById('toggleColorsBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    exportMenuBtn: document.getElementById('exportMenuBtn'),
    exportMenu: document.getElementById('exportMenu'),
    exportPngBtn: document.getElementById('exportPngBtn'),
    printBtn: document.getElementById('printBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonBtn: document.getElementById('importJsonBtn'),
    importFileInput: document.getElementById('importFileInput'),
    newChartBtn: document.getElementById('newChartBtn'),
    openTemplatesBtn: document.getElementById('openTemplatesBtn'),
    hintTemplateBtn: document.getElementById('hintTemplateBtn'),
    duplicateChartBtn: document.getElementById('duplicateChartBtn'),
    renameChartBtn: document.getElementById('renameChartBtn'),
    deleteChartBtn: document.getElementById('deleteChartBtn'),
    helpBtn: document.getElementById('helpBtn'),
    inspector: document.getElementById('inspector'),
    closeInspectorBtn: document.getElementById('closeInspectorBtn'),
    inspectorTypeBadge: document.getElementById('inspectorTypeBadge'),
    inspectorHeading: document.getElementById('inspectorHeading'),
    inspectorText: document.getElementById('inspectorText'),
    inspectorSyncNote: document.getElementById('inspectorSyncNote'),
    inspectorDoneRow: document.getElementById('inspectorDoneRow'),
    inspectorDone: document.getElementById('inspectorDone'),
    inspectorDate: document.getElementById('inspectorDate'),
    inspectorNotes: document.getElementById('inspectorNotes'),
    inspectorOpenPageBtn: document.getElementById('inspectorOpenPageBtn'),
    inspectorZoomBtn: document.getElementById('inspectorZoomBtn'),
    inspectorClearBtn: document.getElementById('inspectorClearBtn'),
    templatesModal: document.getElementById('templatesModal'),
    templateGrid: document.getElementById('templateGrid'),
    promptModal: document.getElementById('promptModal'),
    promptModalTitle: document.getElementById('promptModalTitle'),
    promptForm: document.getElementById('promptForm'),
    promptInput: document.getElementById('promptInput'),
    helpModal: document.getElementById('helpModal'),
    printTitle: document.getElementById('printTitle'),
    printSubtitle: document.getElementById('printSubtitle'),
    toast: document.getElementById('toast'),
  };

  /* ------------------------------------------------------------
     Persistence
     ------------------------------------------------------------ */
  function activeChart() {
    return state.charts.find((c) => c.id === state.activeChartId) || state.charts[0];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.charts) && parsed.charts.length > 0) {
          state = Object.assign(state, parsed);
          if (!state.charts.some((c) => c.id === state.activeChartId)) {
            state.activeChartId = state.charts[0].id;
          }
          return;
        }
      }
    } catch (err) {
      console.warn('Could not read saved Mandala charts:', err);
    }
    // First-time user: create an inviting starter blank chart (with easy link to templates)
    // Actually, let's check what's nicest: a clean blank chart titled "My Mandala Chart"
    // so they can start filling right away without deleting demo text, plus a 1-click template link!
    const starter = createBlankChart('My Mandala Chart');
    state.charts = [starter];
    state.activeChartId = starter.id;
    persistState();
  }

  function persistState() {
    try {
      const chart = activeChart();
      if (chart) chart.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      flashSaveStatus('Saved locally');
    } catch (err) {
      console.warn('Could not save Mandala charts:', err);
      flashSaveStatus('Save error');
    }
  }

  function flashSaveStatus(msg) {
    el.saveStatus.textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      el.saveStatus.textContent = msg;
    }, 240);
  }

  /* ------------------------------------------------------------
     Undo / Redo
     ------------------------------------------------------------ */
  function pushHistory(force = false) {
    const now = Date.now();
    if (!force && now - lastHistoryStamp < 750 && undoStack.length > 0) {
      return;
    }
    lastHistoryStamp = now;
    const chart = activeChart();
    if (!chart) return;
    undoStack.push(cloneData(chart));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function resetHistory() {
    undoStack = [];
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    el.undoBtn.disabled = undoStack.length === 0;
    el.redoBtn.disabled = redoStack.length === 0;
  }

  function undo() {
    if (undoStack.length === 0) return;
    const chart = activeChart();
    redoStack.push(cloneData(chart));
    const prev = undoStack.pop();
    const idx = state.charts.findIndex((c) => c.id === chart.id);
    if (idx !== -1) state.charts[idx] = prev;
    persistState();
    renderAll();
    updateHistoryButtons();
    showToast('Undone');
  }

  function redo() {
    if (redoStack.length === 0) return;
    const chart = activeChart();
    undoStack.push(cloneData(chart));
    const next = redoStack.pop();
    const idx = state.charts.findIndex((c) => c.id === chart.id);
    if (idx !== -1) state.charts[idx] = next;
    persistState();
    renderAll();
    updateHistoryButtons();
    showToast('Redone');
  }

  /* ------------------------------------------------------------
     Rendering
     ------------------------------------------------------------ */
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2200);
  }

  function applyThemeAndPrefs() {
    document.documentElement.setAttribute('data-theme', state.theme);
    el.board.classList.toggle('color-on', !!state.showColors);
    el.toggleColorsBtn.classList.toggle('active', !!state.showColors);
    el.viewGridBtn.classList.toggle('active', state.viewMode === 'grid');
    el.viewFocusBtn.classList.toggle('active', state.viewMode === 'focus');
    el.board.classList.toggle('mode-grid', state.viewMode === 'grid');
    el.board.classList.toggle('mode-focus', state.viewMode === 'focus');
    el.focusBar.hidden = state.viewMode !== 'focus';
  }

  function updateHeaderAndProgress() {
    const chart = activeChart();
    if (!chart) return;
    el.chartTitleDisplay.textContent = chart.title;
    el.printTitle.textContent = chart.title;
    const { done, filled, total } = countProgress(chart);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    el.overallProgressBar.style.width = `${pct}%`;
    el.overallProgressText.textContent = `${done} / ${total}`;
    el.printSubtitle.textContent = `Mandala Chart · ${filled} actions planned · ${done} completed`;
    updateAllTasksBadge();
  }

  function updateFocusBar() {
    const chart = activeChart();
    if (!chart) return;
    if (state.focusedBlock === 4) {
      el.focusBadge.textContent = 'Center Block';
      el.focusTitle.textContent = chart.center.text.trim() || 'Main Goal & 8 Pillars';
    } else {
      const pIdx = SLOT_TO_PILLAR[state.focusedBlock];
      const { done } = countPillarProgress(chart, pIdx);
      el.focusBadge.textContent = `Pillar ${pIdx + 1} · ${done}/8 Done`;
      el.focusTitle.textContent = chart.pillars[pIdx].goal.text.trim() || `${PILLAR_LABELS[pIdx]} Pillar`;
    }

    // Mini-map
    el.minimap.innerHTML = '';
    for (let slot = 0; slot < 9; slot++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'minimap-cell';
      if (slot === 4) btn.classList.add('center');
      if (slot === state.focusedBlock) btn.classList.add('active');
      const label =
        slot === 4
          ? 'Center Block (Main Goal)'
          : `Pillar ${SLOT_TO_PILLAR[slot] + 1}: ${chart.pillars[SLOT_TO_PILLAR[slot]].goal.text || PILLAR_LABELS[SLOT_TO_PILLAR[slot]]}`;
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', () => setFocusedBlock(slot));
      el.minimap.appendChild(btn);
    }
  }

  function autoResizeTextarea(ta) {
    if (!ta) return;
    // Reset any inline auto-fit font size before measuring
    ta.style.fontSize = '';
    ta.style.height = 'auto';
    const parent = ta.parentElement;
    if (!parent) return;
    const maxH = Math.max(24, parent.clientHeight - 6);

    // Gently shrink font size when text would otherwise clip in compact 9×9 cells
    const minFont = state.viewMode === 'focus' ? 11 : 7.5;
    let currentSize = parseFloat(window.getComputedStyle(ta).fontSize) || 11;
    let guard = 0;
    while (ta.scrollHeight > maxH && currentSize > minFont && guard < 10) {
      currentSize -= 0.5;
      ta.style.fontSize = `${currentSize}px`;
      ta.style.height = 'auto';
      guard++;
    }

    ta.style.height = Math.min(ta.scrollHeight, maxH) + 'px';
  }

  function resizeAllTextareas() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (inputMatrix[r][c]) autoResizeTextarea(inputMatrix[r][c]);
      }
    }
  }

  function buildBoard() {
    const chart = activeChart();
    if (!chart) return;

    el.board.innerHTML = '';
    cellElementsByKey.clear();

    for (let blockSlot = 0; blockSlot < 9; blockSlot++) {
      const isCenterBlock = blockSlot === 4;
      const blockPillarIdx = isCenterBlock ? -1 : SLOT_TO_PILLAR[blockSlot];

      const subgrid = document.createElement('div');
      subgrid.className = 'subgrid';
      if (isCenterBlock) subgrid.classList.add('is-center-grid');
      if (!isCenterBlock) subgrid.dataset.pillar = String(blockPillarIdx);
      if (state.focusedBlock === blockSlot) subgrid.classList.add('is-focused');
      subgrid.dataset.blockSlot = String(blockSlot);

      const blockRow = Math.floor(blockSlot / 3);
      const blockCol = blockSlot % 3;

      for (let cellSlot = 0; cellSlot < 9; cellSlot++) {
        const innerRow = Math.floor(cellSlot / 3);
        const innerCol = cellSlot % 3;
        const gRow = blockRow * 3 + innerRow;
        const gCol = blockCol * 3 + innerCol;

        let ref;
        let role;
        let pillarAttr = null;
        let placeholder = '';

        if (isCenterBlock) {
          if (cellSlot === 4) {
            ref = { kind: 'center' };
            role = 'role-goal';
            placeholder = 'Main Goal';
          } else {
            const pIdx = SLOT_TO_PILLAR[cellSlot];
            ref = { kind: 'pillar', p: pIdx };
            role = 'role-pillar';
            pillarAttr = pIdx;
            placeholder = `Pillar ${pIdx + 1}`;
          }
        } else {
          pillarAttr = blockPillarIdx;
          if (cellSlot === 4) {
            ref = { kind: 'pillar', p: blockPillarIdx };
            role = 'role-pillar-mirror';
            placeholder = `Pillar ${blockPillarIdx + 1}`;
          } else {
            const aIdx = SLOT_TO_PILLAR[cellSlot];
            ref = { kind: 'action', p: blockPillarIdx, a: aIdx };
            role = 'role-action';
            placeholder = 'Action…';
          }
        }

        const cellData = getCellRef(chart, ref);
        const key = refKey(ref);
        const hasTodos = countTodos(cellData).total > 0;
        const canOpenPage = ref.kind === 'pillar' || ref.kind === 'action';
        const isLinkable = canOpenPage && cellData.text.trim().length > 0;

        const cellEl = document.createElement('div');
        cellEl.className = `cell ${role}`;
        if (pillarAttr !== null) cellEl.dataset.p = String(pillarAttr);
        if (cellData.done) cellEl.classList.add('is-done');
        if (cellData.notes.trim() || cellData.due) cellEl.classList.add('has-meta');
        if (isLinkable) {
          cellEl.classList.add('is-linkable');
          cellEl.title = 'Click to open To-Do list page (hover pencil to edit inline)';
        }
        cellEl.setAttribute('role', 'gridcell');

        // Textarea for inline editing
        const ta = document.createElement('textarea');
        ta.className = 'cell-input';
        ta.rows = 1;
        ta.value = cellData.text;
        ta.placeholder = placeholder;
        ta.spellcheck = true;
        ta.setAttribute('aria-label', getCellAriaLabel(ref));
        ta.dataset.row = String(gRow);
        ta.dataset.col = String(gCol);
        // When a pillar or action cell already has text, make it readOnly until user clicks Edit inline,
        // so single-clicking navigates smoothly to its dedicated To-Do list page!
        if (isLinkable) ta.readOnly = true;

        ta.addEventListener('input', () => {
          pushHistory(false);
          const current = activeChart();
          const data = getCellRef(current, ref);
          data.text = ta.value;
          autoResizeTextarea(ta);
          syncMirroredCells(ref, ta);
          if (activeInspectorRef && refKey(activeInspectorRef) === key) {
            el.inspectorText.value = ta.value;
          }
          if (ref.kind === 'pillar' || ref.kind === 'center') {
            updateFocusBar();
          }
          updateHeaderAndProgress();
          persistState();
        });

        ta.addEventListener('focus', () => {
          cellEl.classList.add('is-selected');
        });

        ta.addEventListener('blur', () => {
          cellEl.classList.remove('is-selected');
          cellEl.classList.remove('is-editing');
          if (canOpenPage) {
            const currentText = getCellRef(activeChart(), ref).text.trim();
            const nowLinkable = currentText.length > 0;
            ta.readOnly = nowLinkable;
            cellEl.classList.toggle('is-linkable', nowLinkable);
            if (nowLinkable) {
              cellEl.title = 'Click to open To-Do list page (hover pencil to edit inline)';
            } else {
              cellEl.removeAttribute('title');
            }
          }
        });

        ta.addEventListener('keydown', (e) => handleCellKeydown(e, gRow, gCol, ref));

        // Single click on any filled pillar or action opens its dedicated To-Do List page
        if (canOpenPage) {
          cellEl.addEventListener('click', (e) => {
            if (e.target.closest('.cell-controls') || e.target.closest('.zoom-pill')) return;
            if (!ta.readOnly || cellEl.classList.contains('is-editing')) return;
            if (!getCellRef(activeChart(), ref).text.trim()) return;
            navigateToCellPage(ref);
          });
        }

        // Zoom button on pillar hover
        if (ref.kind === 'pillar') {
          const targetBlockSlot = OUTER_POSITIONS[ref.p];
          const zoomBtn = document.createElement('button');
          zoomBtn.type = 'button';
          zoomBtn.className = 'zoom-pill';
          zoomBtn.title = 'Focus on this 3×3 block';
          zoomBtn.setAttribute('aria-label', 'Focus on this 3×3 block');
          zoomBtn.innerHTML =
            '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
          zoomBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setFocusedBlock(targetBlockSlot);
            state.viewMode = 'focus';
            applyThemeAndPrefs();
            persistState();
            requestAnimationFrame(resizeAllTextareas);
          });
          cellEl.appendChild(zoomBtn);
        }

        // Click anywhere in cell padding focuses textarea when editable
        cellEl.addEventListener('mousedown', (e) => {
          if (e.target === cellEl && !ta.readOnly) {
            e.preventDefault();
            ta.focus();
          }
        });

        cellEl.appendChild(ta);

        // Corner action buttons (check off + quick inline edit / details)
        const controls = document.createElement('div');
        controls.className = 'cell-controls';
        if (cellData.done) controls.classList.add('has-done');
        if (cellData.notes.trim() || cellData.due) controls.classList.add('has-meta');

        if (ref.kind === 'action') {
          const checkBtn = document.createElement('button');
          checkBtn.type = 'button';
          checkBtn.className = 'cell-ctrl-btn';
          if (cellData.done) checkBtn.classList.add('done-active');
          checkBtn.title = cellData.done ? 'Mark incomplete' : 'Mark complete';
          checkBtn.setAttribute('aria-label', checkBtn.title);
          checkBtn.innerHTML =
            '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
          checkBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleActionDone(ref);
          });
          controls.appendChild(checkBtn);
        }

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'cell-ctrl-btn';
        editBtn.title = canOpenPage ? 'Edit text inline' : 'Details & notes';
        editBtn.setAttribute('aria-label', editBtn.title);
        editBtn.innerHTML =
          '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (canOpenPage) {
            ta.readOnly = false;
            cellEl.classList.add('is-editing');
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);
          } else {
            openInspector(ref);
          }
        });
        controls.appendChild(editBtn);
        cellEl.appendChild(controls);

        // Task count badge (if cell has to-do items) OR small notes/due dot
        updateCellMetaIndicator(cellEl, cellData, hasTodos);

        // Pillar completion mini tag on outer pillar center cell
        if (role === 'role-pillar-mirror') {
          const tag = document.createElement('span');
          tag.className = 'pillar-progress-tag';
          tag.dataset.pillarProgress = String(blockPillarIdx);
          const { done } = countPillarProgress(chart, blockPillarIdx);
          tag.textContent = `${done}/8`;
          if (done === 8) tag.classList.add('all-done');
          cellEl.appendChild(tag);
        }

        subgrid.appendChild(cellEl);
        inputMatrix[gRow][gCol] = ta;

        if (!cellElementsByKey.has(key)) cellElementsByKey.set(key, []);
        cellElementsByKey.get(key).push({ cellEl, ta, controls, ref });
      }

      el.board.appendChild(subgrid);
    }

    requestAnimationFrame(resizeAllTextareas);
  }

  function getCellAriaLabel(ref) {
    if (ref.kind === 'center') return 'Main Goal';
    if (ref.kind === 'pillar') return `Pillar ${ref.p + 1}`;
    return `Pillar ${ref.p + 1}, Action ${ref.a + 1}`;
  }

  function updateCellMetaIndicator(cellEl, cellData) {
    const { done, total } = countTodos(cellData);
    let badge = cellEl.querySelector('.todo-count-badge');
    let dot = cellEl.querySelector('.meta-dot');

    if (total > 0) {
      if (dot) dot.remove();
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'todo-count-badge';
        cellEl.appendChild(badge);
      }
      badge.textContent = `✓${done}/${total}`;
      badge.classList.toggle('all-done', done === total);
      badge.title = `${done} of ${total} to-do tasks completed`;
      return;
    }

    if (badge) badge.remove();
    const hasMeta = !!(cellData.notes.trim() || cellData.due);
    if (hasMeta && !dot) {
      dot = document.createElement('span');
      dot.className = 'meta-dot';
      cellEl.appendChild(dot);
    } else if (!hasMeta && dot) {
      dot.remove();
    }
    if (dot) {
      dot.title = [cellData.due ? `Due: ${cellData.due}` : '', cellData.notes.trim() ? 'Has notes' : '']
        .filter(Boolean)
        .join(' · ');
    }
  }

  function syncMirroredCells(ref, sourceTa = null) {
    const chart = activeChart();
    const data = getCellRef(chart, ref);
    const list = cellElementsByKey.get(refKey(ref)) || [];
    const canOpenPage = ref.kind === 'pillar' || ref.kind === 'action';
    list.forEach(({ cellEl, ta, controls }) => {
      if (ta !== sourceTa && ta.value !== data.text) {
        ta.value = data.text;
        autoResizeTextarea(ta);
      }
      cellEl.classList.toggle('is-done', !!data.done);
      const hasMeta = !!(data.notes.trim() || data.due || countTodos(data).total > 0);
      cellEl.classList.toggle('has-meta', hasMeta);
      controls.classList.toggle('has-done', !!data.done);
      controls.classList.toggle('has-meta', hasMeta);

      if (canOpenPage && !cellEl.classList.contains('is-editing') && document.activeElement !== ta) {
        const nowLinkable = data.text.trim().length > 0;
        ta.readOnly = nowLinkable;
        cellEl.classList.toggle('is-linkable', nowLinkable);
      }

      // Update check button appearance
      const checkBtn = controls.querySelector('.cell-ctrl-btn');
      if (ref.kind === 'action' && checkBtn) {
        checkBtn.classList.toggle('done-active', !!data.done);
        checkBtn.title = data.done ? 'Mark incomplete' : 'Mark complete';
      }

      updateCellMetaIndicator(cellEl, data);
    });

    if (ref.kind === 'action') {
      updatePillarProgressTag(ref.p);
    }
  }

  function updatePillarProgressTag(pIdx) {
    const chart = activeChart();
    const tag = el.board.querySelector(`[data-pillar-progress="${pIdx}"]`);
    if (!tag) return;
    const { done } = countPillarProgress(chart, pIdx);
    tag.textContent = `${done}/8`;
    tag.classList.toggle('all-done', done === 8);
  }

  function toggleActionDone(ref) {
    pushHistory(true);
    const chart = activeChart();
    const data = getCellRef(chart, ref);
    data.done = !data.done;
    syncMirroredCells(ref);
    if (activeInspectorRef && refKey(activeInspectorRef) === refKey(ref)) {
      el.inspectorDone.checked = data.done;
    }
    updateHeaderAndProgress();
    updateFocusBar();
    persistState();
  }

  function handleCellKeydown(e, row, col, ref) {
    const ta = e.currentTarget;

    // Enter commits and moves right/down (Shift+Enter inserts newline)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      moveFocus(row, col, 0, 1);
      return;
    }

    if (e.key === 'Escape') {
      ta.blur();
      return;
    }

    // Arrow key navigation when cursor is at start/end or cell is empty
    const atStart = ta.selectionStart === 0 && ta.selectionEnd === 0;
    const atEnd = ta.selectionStart === ta.value.length && ta.selectionEnd === ta.value.length;

    if (e.key === 'ArrowRight' && atEnd && (e.altKey || !ta.value.includes('\n'))) {
      e.preventDefault();
      moveFocus(row, col, 0, 1);
    } else if (e.key === 'ArrowLeft' && atStart && (e.altKey || !ta.value.includes('\n'))) {
      e.preventDefault();
      moveFocus(row, col, 0, -1);
    } else if (e.key === 'ArrowDown' && atEnd) {
      e.preventDefault();
      moveFocus(row, col, 1, 0);
    } else if (e.key === 'ArrowUp' && atStart) {
      e.preventDefault();
      moveFocus(row, col, -1, 0);
    }
  }

  function moveFocus(row, col, dRow, dCol) {
    let nr = row + dRow;
    let nc = col + dCol;

    if (state.viewMode === 'focus') {
      const bRow = Math.floor(state.focusedBlock / 3);
      const bCol = state.focusedBlock % 3;
      const minR = bRow * 3;
      const maxR = minR + 2;
      const minC = bCol * 3;
      const maxC = minC + 2;
      if (nc > maxC) { nc = minC; nr++; }
      if (nc < minC) { nc = maxC; nr--; }
      if (nr < minR || nr > maxR) return;
    } else {
      if (nc > 8) { nc = 0; nr++; }
      if (nc < 0) { nc = 8; nr--; }
      if (nr < 0 || nr > 8) return;
    }

    const target = inputMatrix[nr]?.[nc];
    if (target) {
      if (target.readOnly) {
        target.readOnly = false;
        target.parentElement?.classList.add('is-editing');
      }
      target.focus();
      target.select();
    }
  }

  function setFocusedBlock(blockSlot) {
    state.focusedBlock = blockSlot;
    el.board.querySelectorAll('.subgrid').forEach((sg) => {
      sg.classList.toggle('is-focused', Number(sg.dataset.blockSlot) === blockSlot);
    });
    updateFocusBar();
    persistState();
    requestAnimationFrame(resizeAllTextareas);
  }

  function renderAll() {
    applyThemeAndPrefs();
    buildBoard();
    updateHeaderAndProgress();
    updateFocusBar();
    applyTasksPanelVisibility();
    renderAllTasksPanel();
    renderCurrentView();
    if (activeInspectorRef) {
      const chart = activeChart();
      const data = getCellRef(chart, activeInspectorRef);
      if (data) {
        el.inspectorText.value = data.text;
        el.inspectorDone.checked = !!data.done;
        el.inspectorDate.value = data.due || '';
        el.inspectorNotes.value = data.notes || '';
      }
    }
  }

  /* ------------------------------------------------------------
     Hash Routing & Dedicated Subpart / Pillar To-Do Page
     ------------------------------------------------------------ */
  function parseHashRoute() {
    const hash = window.location.hash || '';
    const actionMatch = hash.match(/^#\/p\/([0-7])\/a\/([0-7])$/);
    if (actionMatch) {
      return { kind: 'action', p: Number(actionMatch[1]), a: Number(actionMatch[2]) };
    }
    const pillarMatch = hash.match(/^#\/p\/([0-7])$/);
    if (pillarMatch) {
      return { kind: 'pillar', p: Number(pillarMatch[1]) };
    }
    return null;
  }

  function hashForRef(ref) {
    if (!ref) return '#/';
    if (ref.kind === 'pillar') return `#/p/${ref.p}`;
    if (ref.kind === 'action') return `#/p/${ref.p}/a/${ref.a}`;
    return '#/';
  }

  function navigateToCellPage(ref) {
    closeInspector();
    closeAllPopovers();
    todoFilter = 'all';
    const nextHash = hashForRef(ref);
    if (window.location.hash === nextHash) {
      activePageRef = ref;
      renderCurrentView();
    } else {
      window.location.hash = nextHash;
    }
  }

  function navigateHome() {
    if (window.location.hash && window.location.hash !== '#/' && window.location.hash !== '#') {
      window.location.hash = '#/';
    } else {
      activePageRef = null;
      renderCurrentView();
    }
  }

  function renderCurrentView() {
    const onPage = !!activePageRef;
    el.boardView.hidden = onPage;
    el.todoPageView.hidden = !onPage;

    if (onPage) {
      renderTodoPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      requestAnimationFrame(resizeAllTextareas);
    }
  }

  function renderTodoPage() {
    const chart = activeChart();
    if (!chart || !activePageRef) return;
    const ref = activePageRef;
    const data = getCellRef(chart, ref);
    if (!data) {
      navigateHome();
      return;
    }
    ensureTodos(data);

    el.todoPageView.dataset.p = String(ref.p);

    const pillarName = chart.pillars[ref.p].goal.text.trim() || `Pillar ${ref.p + 1}`;
    const isAction = ref.kind === 'action';

    // Breadcrumbs
    el.todoBreadcrumbs.innerHTML = '';
    const chartCrumb = document.createElement('button');
    chartCrumb.type = 'button';
    chartCrumb.className = 'crumb-btn';
    chartCrumb.textContent = chart.title;
    chartCrumb.addEventListener('click', navigateHome);
    el.todoBreadcrumbs.appendChild(chartCrumb);

    const sep1 = document.createElement('span');
    sep1.className = 'crumb-sep';
    sep1.textContent = '›';
    el.todoBreadcrumbs.appendChild(sep1);

    if (isAction) {
      const pillarCrumb = document.createElement('button');
      pillarCrumb.type = 'button';
      pillarCrumb.className = 'crumb-btn';
      pillarCrumb.textContent = pillarName;
      pillarCrumb.addEventListener('click', () => navigateToCellPage({ kind: 'pillar', p: ref.p }));
      el.todoBreadcrumbs.appendChild(pillarCrumb);

      const sep2 = document.createElement('span');
      sep2.className = 'crumb-sep';
      sep2.textContent = '›';
      el.todoBreadcrumbs.appendChild(sep2);

      const currentCrumb = document.createElement('span');
      currentCrumb.className = 'crumb-current';
      currentCrumb.textContent = data.text.trim() || `Subpart ${ref.a + 1}`;
      el.todoBreadcrumbs.appendChild(currentCrumb);
    } else {
      const currentCrumb = document.createElement('span');
      currentCrumb.className = 'crumb-current';
      currentCrumb.textContent = pillarName;
      el.todoBreadcrumbs.appendChild(currentCrumb);
    }

    // Badge & hero controls
    el.todoPillarBadgeText.textContent = isAction ? pillarName : `Pillar ${ref.p + 1} · ${PILLAR_LABELS[ref.p]}`;
    el.todoPageTitle.value = data.text;
    el.todoPageTitle.placeholder = isAction ? `Subpart ${ref.a + 1}` : `Pillar ${ref.p + 1}`;
    el.todoPageDue.value = isoToDisplayDate(data.due || '');
    el.todoPageNotes.value = data.notes || '';
    refreshDatePlaceholders();

    el.todoToggleDoneBtn.hidden = !isAction;
    el.todoToggleDoneBtn.classList.toggle('is-done', !!data.done);
    el.todoToggleDoneLabel.textContent = data.done ? 'Completed' : 'Mark complete';

    el.todoFocusBlockBtn.hidden = false;
    el.todoFocusBlockBtn.onclick = () => {
      state.focusedBlock = OUTER_POSITIONS[ref.p];
      state.viewMode = 'focus';
      applyThemeAndPrefs();
      persistState();
      navigateHome();
    };

    // Subparts grid for Pillar pages
    if (isAction) {
      el.pillarSubpartsSection.hidden = true;
    } else {
      el.pillarSubpartsSection.hidden = false;
      renderPillarSubpartsGrid(ref.p);
    }

    renderTodoList();
  }

  function renderPillarSubpartsGrid(pIdx) {
    const chart = activeChart();
    const pillar = chart.pillars[pIdx];
    const { done } = countPillarProgress(chart, pIdx);
    el.pillarSubpartsCount.textContent = `${done} / 8 completed`;
    el.pillarSubpartsGrid.innerHTML = '';

    pillar.actions.forEach((act, aIdx) => {
      const txt = act.text.trim();
      const todoStats = countTodos(act);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'subpart-card';
      if (!txt) card.classList.add('is-empty');
      if (act.done) card.classList.add('is-done');
      const taskLabel = todoStats.total > 0 ? `${todoStats.done}/${todoStats.total} tasks` : 'Open to-do list';
      card.innerHTML = `
        <span class="subpart-card-title">${escapeHtml(txt || `+ Add subpart ${aIdx + 1}`)}</span>
        <span class="subpart-card-footer">
          <span>${act.done ? 'Done' : taskLabel}</span>
          <span aria-hidden="true">→</span>
        </span>
      `;
      card.addEventListener('click', () => navigateToCellPage({ kind: 'action', p: pIdx, a: aIdx }));
      el.pillarSubpartsGrid.appendChild(card);
    });
  }

  function isOverdue(dateStr, done) {
    if (!dateStr || done) return false;
    const now = new Date();
    const today = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    return dateStr < today;
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curYear = new Date().getFullYear();
    return y !== curYear ? `${d} ${months[m - 1]} ${y}` : `${d} ${months[m - 1]}`;
  }

  /* ------------------------------------------------------------
     Sticky Calendar Date Picker (DD/MM/YYYY + saved Month & Year)
     ------------------------------------------------------------ */
  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toIsoDate(year, monthIdx, day) {
    return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`;
  }

  function isoToDisplayDate(iso) {
    if (!iso) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso).trim());
    if (!m) return '';
    return `${m[3]}/${m[2]}/${m[1]}`;
  }

  function parseDisplayDate(str) {
    const clean = String(str || '').trim();
    if (!clean) return '';
    // Accept D/M/YYYY or DD/MM/YYYY (also allow dash or dot separator)
    const match = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(clean);
    if (!match) return null;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) return null;
    const probe = new Date(year, month - 1, day);
    if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) return null;
    return toIsoDate(year, month - 1, day);
  }

  function getStickyCalendarPref() {
    if (!state.calendarPref || typeof state.calendarPref !== 'object') {
      state.calendarPref = { year: null, month: null };
    }
    const now = new Date();
    const year = Number.isInteger(state.calendarPref.year) ? state.calendarPref.year : now.getFullYear();
    const month = Number.isInteger(state.calendarPref.month) ? state.calendarPref.month : now.getMonth();
    return { year, month };
  }

  function setStickyCalendarPref(year, month) {
    if (!state.calendarPref || typeof state.calendarPref !== 'object') {
      state.calendarPref = { year: null, month: null };
    }
    state.calendarPref.year = year;
    state.calendarPref.month = month;
    refreshDatePlaceholders();
    persistState();
  }

  function refreshDatePlaceholders() {
    const pref = state.calendarPref || {};
    const mm = Number.isInteger(pref.month) ? pad2(pref.month + 1) : 'mm';
    const yyyy = Number.isInteger(pref.year) ? String(pref.year) : 'yyyy';
    const ph = `dd/${mm}/${yyyy}`;
    if (el.todoNewDue) el.todoNewDue.placeholder = ph;
    if (el.todoPageDue) el.todoPageDue.placeholder = ph;
  }

  function initCalendarControls() {
    el.calMonthSelect.innerHTML = '';
    MONTH_NAMES.forEach((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      el.calMonthSelect.appendChild(opt);
    });
    populateYearOptions(getStickyCalendarPref().year);
  }

  function populateYearOptions(ensureYear) {
    const curYear = new Date().getFullYear();
    const minY = Math.min(curYear - 5, ensureYear - 2, 2020);
    const maxY = Math.max(curYear + 15, ensureYear + 2, 2040);
    el.calYearSelect.innerHTML = '';
    for (let y = minY; y <= maxY; y++) {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = String(y);
      el.calYearSelect.appendChild(opt);
    }
    el.calYearSelect.value = String(ensureYear);
  }

  function renderCalendarGrid() {
    const { year, month } = getStickyCalendarPref();
    populateYearOptions(year);
    el.calMonthSelect.value = String(month);
    el.calYearSelect.value = String(year);
    el.calStickyHint.textContent = `Saved: ${MONTH_SHORT[month]} ${year}`;

    const selectedIso = activeCalendarTarget ? activeCalendarTarget.getIso() : '';
    const today = new Date();
    const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    el.calDaysGrid.innerHTML = '';
    const totalCells = 42;
    for (let i = 0; i < totalCells; i++) {
      let cellYear = year;
      let cellMonth = month;
      let cellDay;
      let isOutside = false;

      if (i < firstDay) {
        cellDay = daysInPrev - firstDay + 1 + i;
        cellMonth = month - 1;
        if (cellMonth < 0) { cellMonth = 11; cellYear--; }
        isOutside = true;
      } else if (i >= firstDay + daysInMonth) {
        cellDay = i - firstDay - daysInMonth + 1;
        cellMonth = month + 1;
        if (cellMonth > 11) { cellMonth = 0; cellYear++; }
        isOutside = true;
      } else {
        cellDay = i - firstDay + 1;
      }

      const iso = toIsoDate(cellYear, cellMonth, cellDay);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      if (isOutside) btn.classList.add('is-outside');
      if (iso === todayIso) btn.classList.add('is-today');
      if (iso === selectedIso) btn.classList.add('is-selected');
      btn.textContent = String(cellDay);
      btn.setAttribute('aria-label', `${MONTH_NAMES[cellMonth]} ${cellDay}, ${cellYear}`);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        // Save the chosen month & year so it stays remembered until changed
        setStickyCalendarPref(cellYear, cellMonth);
        if (activeCalendarTarget) {
          activeCalendarTarget.onSelect(iso);
        }
        closeCalendarPopover();
      });
      el.calDaysGrid.appendChild(btn);
    }
  }

  function positionCalendarPopover(anchorEl) {
    const pop = el.calendarPopover;
    const rect = anchorEl.getBoundingClientRect();
    const popW = pop.offsetWidth || 268;
    const popH = pop.offsetHeight || 310;
    const margin = 8;

    let left = rect.right - popW;
    if (left < margin) left = rect.left;
    if (left + popW > window.innerWidth - margin) left = window.innerWidth - popW - margin;
    if (left < margin) left = margin;

    let top = rect.bottom + 6;
    if (top + popH > window.innerHeight - margin && rect.top - popH - 6 > margin) {
      top = rect.top - popH - 6;
    }

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function openCalendarPopover(anchorEl, getIso, onSelect) {
    closeAllPopovers();
    activeCalendarTarget = { anchorEl, getIso, onSelect };
    el.calendarPopover.hidden = false;
    // Always open on the remembered (sticky) month & year!
    renderCalendarGrid();
    positionCalendarPopover(anchorEl);
  }

  function closeCalendarPopover() {
    el.calendarPopover.hidden = true;
    activeCalendarTarget = null;
  }

  function autoFormatDateTyping(inputEl) {
    const digits = inputEl.value.replace(/\D/g, '').slice(0, 8);
    let out = digits;
    if (digits.length > 4) {
      out = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      out = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    if (inputEl.value !== out) inputEl.value = out;
  }

  el.calMonthSelect.addEventListener('change', () => {
    const { year } = getStickyCalendarPref();
    const month = Number(el.calMonthSelect.value);
    setStickyCalendarPref(year, month);
    renderCalendarGrid();
  });

  el.calYearSelect.addEventListener('change', () => {
    const { month } = getStickyCalendarPref();
    const year = Number(el.calYearSelect.value);
    setStickyCalendarPref(year, month);
    renderCalendarGrid();
  });

  el.calPrevMonth.addEventListener('click', (e) => {
    e.stopPropagation();
    let { year, month } = getStickyCalendarPref();
    month -= 1;
    if (month < 0) { month = 11; year -= 1; }
    setStickyCalendarPref(year, month);
    renderCalendarGrid();
  });

  el.calNextMonth.addEventListener('click', (e) => {
    e.stopPropagation();
    let { year, month } = getStickyCalendarPref();
    month += 1;
    if (month > 11) { month = 0; year += 1; }
    setStickyCalendarPref(year, month);
    renderCalendarGrid();
  });

  el.calTodayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = new Date();
    const iso = toIsoDate(t.getFullYear(), t.getMonth(), t.getDate());
    setStickyCalendarPref(t.getFullYear(), t.getMonth());
    if (activeCalendarTarget) activeCalendarTarget.onSelect(iso);
    closeCalendarPopover();
  });

  el.calClearBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeCalendarTarget) activeCalendarTarget.onSelect('');
    closeCalendarPopover();
  });

  el.calendarPopover.addEventListener('click', (e) => e.stopPropagation());

  document.addEventListener('click', (e) => {
    if (
      !el.calendarPopover.hidden &&
      !e.target.closest('#calendarPopover') &&
      !e.target.closest('.date-picker-wrap') &&
      !e.target.closest('.todo-item-due') &&
      !e.target.closest('.atp-due-btn')
    ) {
      closeCalendarPopover();
    }
  });

  function renderTodoList() {
    const chart = activeChart();
    if (!chart || !activePageRef) return;
    const data = getCellRef(chart, activePageRef);
    const todos = ensureTodos(data);

    const doneCount = todos.filter((t) => t.done).length;
    const activeCount = todos.length - doneCount;
    const pct = todos.length > 0 ? Math.round((doneCount / todos.length) * 100) : 0;

    el.todoProgressBar.style.width = `${pct}%`;
    el.todoProgressText.textContent =
      todos.length > 0 ? `${doneCount} / ${todos.length} tasks done (${pct}%)` : '0 tasks yet';

    el.countAll.textContent = String(todos.length);
    el.countActive.textContent = String(activeCount);
    el.countDone.textContent = String(doneCount);

    document.querySelectorAll('.todo-filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === todoFilter);
    });

    const filtered = todos.filter((t) => {
      if (todoFilter === 'active') return !t.done;
      if (todoFilter === 'completed') return !!t.done;
      return true;
    });

    el.todoList.innerHTML = '';

    if (filtered.length === 0) {
      el.todoEmpty.hidden = false;
      if (todos.length === 0) {
        const name = data.text.trim() || 'this subpart';
        el.todoEmptyTitle.textContent = `No to-do items for "${name}" yet`;
        el.todoEmptyDesc.textContent = 'Add small, concrete tasks above and press Enter to track your progress.';
      } else if (todoFilter === 'active') {
        el.todoEmptyTitle.textContent = 'All caught up!';
        el.todoEmptyDesc.textContent = 'Every task in this list is completed.';
      } else {
        el.todoEmptyTitle.textContent = 'No completed tasks yet';
        el.todoEmptyDesc.textContent = 'Check off tasks as you finish them.';
      }
    } else {
      el.todoEmpty.hidden = true;
      filtered.forEach((item) => {
        const realIdx = todos.indexOf(item);
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (item.done) li.classList.add('is-done');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-check';
        checkbox.checked = !!item.done;
        checkbox.setAttribute('aria-label', `Mark "${item.text}" as ${item.done ? 'incomplete' : 'complete'}`);
        checkbox.addEventListener('change', () => {
          pushHistory(true);
          item.done = checkbox.checked;
          item.completedAt = item.done ? Date.now() : null;
          syncMirroredCells(activePageRef);
          persistState();
          renderTodoList();
        });

        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.className = 'todo-item-text';
        textInput.value = item.text;
        textInput.setAttribute('aria-label', 'Edit task');
        textInput.addEventListener('input', () => {
          pushHistory(false);
          item.text = textInput.value;
          persistState();
        });
        textInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            textInput.blur();
          }
        });

        li.appendChild(checkbox);
        li.appendChild(textInput);

        if (item.due) {
          const dueBtn = document.createElement('button');
          dueBtn.type = 'button';
          dueBtn.className = 'todo-item-due';
          if (isOverdue(item.due, item.done)) dueBtn.classList.add('is-overdue');
          dueBtn.textContent = formatShortDate(item.due);
          dueBtn.title = `Due ${isoToDisplayDate(item.due)} — click to change`;
          dueBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openCalendarPopover(
              dueBtn,
              () => item.due || '',
              (iso) => {
                pushHistory(true);
                item.due = iso;
                persistState();
                renderTodoList();
              }
            );
          });
          li.appendChild(dueBtn);
        }

        const actions = document.createElement('div');
        actions.className = 'todo-item-actions';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'todo-icon-btn';
        upBtn.title = 'Move up';
        upBtn.disabled = realIdx === 0;
        upBtn.innerHTML =
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
        upBtn.addEventListener('click', () => {
          if (realIdx <= 0) return;
          pushHistory(true);
          [todos[realIdx - 1], todos[realIdx]] = [todos[realIdx], todos[realIdx - 1]];
          persistState();
          renderTodoList();
        });

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'todo-icon-btn';
        downBtn.title = 'Move down';
        downBtn.disabled = realIdx === todos.length - 1;
        downBtn.innerHTML =
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
        downBtn.addEventListener('click', () => {
          if (realIdx >= todos.length - 1) return;
          pushHistory(true);
          [todos[realIdx + 1], todos[realIdx]] = [todos[realIdx], todos[realIdx + 1]];
          persistState();
          renderTodoList();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'todo-icon-btn danger';
        delBtn.title = 'Delete task';
        delBtn.innerHTML =
          '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
        delBtn.addEventListener('click', () => {
          pushHistory(true);
          todos.splice(realIdx, 1);
          syncMirroredCells(activePageRef);
          persistState();
          renderTodoList();
        });

        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(delBtn);
        li.appendChild(actions);

        el.todoList.appendChild(li);
      });
    }

    el.todoFooterBar.hidden = todos.length === 0;
    el.todoRemainingText.textContent = `${activeCount} remaining`;
    el.todoClearCompletedBtn.hidden = doneCount === 0;
    updateAllTasksBadge();
    if (state.tasksPanelOpen) renderAllTasksPanel();
  }

  /* ------------------------------------------------------------
     All Tasks Side Panel (Sorted in Day Order across all subparts)
     Completed tasks stay stored in each subpart permanently, and
     automatically leave All Tasks 24 hours after completion.
     ------------------------------------------------------------ */
  const DONE_VISIBLE_MS = 24 * 60 * 60 * 1000; // 1 day

  function isVisibleInAllTasks(todo) {
    if (!todo.done) return true;
    return typeof todo.completedAt === 'number' && Date.now() - todo.completedAt < DONE_VISIBLE_MS;
  }

  function collectAllTasks(chart) {
    const items = [];
    if (!chart) return items;
    chart.pillars.forEach((pillar, pIdx) => {
      const pillarName = pillar.goal.text.trim() || `Pillar ${pIdx + 1}`;
      ensureTodos(pillar.goal).forEach((todo) => {
        items.push({
          todo,
          ref: { kind: 'pillar', p: pIdx },
          pIdx,
          originLabel: pillarName,
        });
      });
      pillar.actions.forEach((act, aIdx) => {
        const subName = act.text.trim() || `Subpart ${aIdx + 1}`;
        ensureTodos(act).forEach((todo) => {
          items.push({
            todo,
            ref: { kind: 'action', p: pIdx, a: aIdx },
            pIdx,
            originLabel: `${pillarName} › ${subName}`,
          });
        });
      });
    });
    return items;
  }

  function updateAllTasksBadge() {
    const chart = activeChart();
    const all = collectAllTasks(chart);
    const activeCount = all.filter((x) => !x.todo.done).length;
    el.allTasksBtnCount.textContent = String(activeCount);
    el.allTasksBtnCount.hidden = activeCount === 0;
  }

  function applyTasksPanelVisibility() {
    const open = !!state.tasksPanelOpen;
    el.allTasksPanel.hidden = !open;
    el.allTasksBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
  }

  function toggleAllTasksPanel(forceOpen) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !state.tasksPanelOpen;
    state.tasksPanelOpen = next;
    applyTasksPanelVisibility();
    persistState();
    if (next && activePageRef) {
      navigateHome();
    }
    if (next) {
      renderAllTasksPanel();
    }
    requestAnimationFrame(() => requestAnimationFrame(resizeAllTextareas));
  }

  function getDayGroupLabel(isoDate, todayIso) {
    if (!isoDate) return { label: 'No date', kind: 'none' };
    if (isoDate === todayIso) return { label: `Today · ${formatShortDate(isoDate)}`, kind: 'today' };
    const [y, m, d] = isoDate.split('-').map(Number);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekday = y && m && d ? dayNames[new Date(y, m - 1, d).getDay()] : '';
    const formatted = formatShortDate(isoDate);
    if (isoDate < todayIso) {
      return { label: `Overdue · ${weekday ? weekday + ', ' : ''}${formatted}`, kind: 'overdue' };
    }
    return { label: `${weekday ? weekday + ', ' : ''}${formatted}`, kind: 'upcoming' };
  }

  function renderAllTasksPanel() {
    updateAllTasksBadge();
    if (!state.tasksPanelOpen) return;

    const chart = activeChart();
    const visibleAll = collectAllTasks(chart).filter((x) => isVisibleInAllTasks(x.todo));
    const doneCount = visibleAll.filter((x) => x.todo.done).length;
    const activeCount = visibleAll.length - doneCount;

    el.atpCountAll.textContent = String(visibleAll.length);
    el.atpCountActive.textContent = String(activeCount);
    el.atpCountDone.textContent = String(doneCount);
    el.atpSubtitle.textContent =
      visibleAll.length > 0 ? `${activeCount} left · Sorted by day` : 'Sorted by day';

    document.querySelectorAll('.atp-filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.atpFilter === allTasksFilter);
    });

    const filtered = visibleAll.filter((entry) => {
      if (allTasksFilter === 'active') return !entry.todo.done;
      if (allTasksFilter === 'completed') return !!entry.todo.done;
      return true;
    });

    // Sort strictly chronologically by due date (earliest first), undated at the bottom
    filtered.sort((a, b) => {
      const da = a.todo.due || '';
      const db = b.todo.due || '';
      if (da && db && da !== db) return da < db ? -1 : 1;
      if (da && !db) return -1;
      if (!da && db) return 1;
      return (a.todo.createdAt || 0) - (b.todo.createdAt || 0);
    });

    el.atpListWrap.innerHTML = '';

    if (filtered.length === 0) {
      el.atpEmpty.hidden = false;
      el.atpListWrap.hidden = true;
      if (allTasksFilter === 'completed') {
        el.atpEmptyTitle.textContent = 'No recently completed tasks';
        el.atpEmptyDesc.textContent = 'Completed tasks show here for 24 hours, then stay saved inside each subpart.';
      } else if (visibleAll.length === 0) {
        el.atpEmptyTitle.textContent = 'No active tasks';
        el.atpEmptyDesc.textContent = 'Tasks you add inside any subpart appear here sorted by day. Completed tasks auto-hide after 24 hours and stay saved in their subpart.';
      } else {
        el.atpEmptyTitle.textContent = 'All caught up!';
        el.atpEmptyDesc.textContent = 'Every task across your chart is marked complete.';
      }
      return;
    }

    el.atpEmpty.hidden = true;
    el.atpListWrap.hidden = false;

    const today = new Date();
    const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

    // Group by day key
    const groups = [];
    const groupMap = new Map();
    filtered.forEach((entry) => {
      const key = entry.todo.due || '__none__';
      if (!groupMap.has(key)) {
        const g = { key, date: entry.todo.due || '', entries: [] };
        groupMap.set(key, g);
        groups.push(g);
      }
      groupMap.get(key).entries.push(entry);
    });

    groups.forEach((group) => {
      const section = document.createElement('div');
      section.className = 'atp-group';

      const allInGroupDone = group.entries.every((e) => e.todo.done);
      const { label, kind } = getDayGroupLabel(group.date, todayIso);

      const header = document.createElement('div');
      header.className = 'atp-group-header';
      if (kind === 'overdue' && !allInGroupDone) header.classList.add('is-overdue');
      if (kind === 'today') header.classList.add('is-today');
      header.innerHTML = `<span>${escapeHtml(label)}</span><span class="atp-group-count">${group.entries.length}</span>`;
      section.appendChild(header);

      group.entries.forEach((entry) => {
        const { todo, ref, pIdx, originLabel } = entry;
        const row = document.createElement('div');
        row.className = 'atp-item';
        row.dataset.p = String(pIdx);
        if (todo.done) row.classList.add('is-done');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'atp-check';
        checkbox.checked = !!todo.done;
        checkbox.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.done ? 'incomplete' : 'complete'}`);
        checkbox.addEventListener('change', () => {
          pushHistory(true);
          todo.done = checkbox.checked;
          todo.completedAt = todo.done ? Date.now() : null;
          syncMirroredCells(ref);
          persistState();
          renderAllTasksPanel();
        });

        const body = document.createElement('div');
        body.className = 'atp-item-body';

        const textEl = document.createElement('div');
        textEl.className = 'atp-item-text';
        textEl.textContent = todo.text;

        const meta = document.createElement('div');
        meta.className = 'atp-item-meta';

        const originBtn = document.createElement('button');
        originBtn.type = 'button';
        originBtn.className = 'atp-origin-btn';
        originBtn.title = `Open ${originLabel} To-Do list`;
        originBtn.innerHTML = `<span class="atp-origin-dot" aria-hidden="true"></span><span class="atp-origin-label">${escapeHtml(originLabel)}</span>`;
        originBtn.addEventListener('click', () => navigateToCellPage(ref));

        const dueBtn = document.createElement('button');
        dueBtn.type = 'button';
        dueBtn.className = 'atp-due-btn';
        if (isOverdue(todo.due, todo.done)) dueBtn.classList.add('is-overdue');
        dueBtn.textContent = todo.due ? formatShortDate(todo.due) : 'Set date';
        dueBtn.title = todo.due ? `Due ${isoToDisplayDate(todo.due)} — click to reschedule` : 'Set due date';
        dueBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCalendarPopover(
            dueBtn,
            () => todo.due || '',
            (iso) => {
              pushHistory(true);
              todo.due = iso;
              persistState();
              renderAllTasksPanel();
            }
          );
        });

        meta.appendChild(originBtn);
        meta.appendChild(dueBtn);
        body.appendChild(textEl);
        body.appendChild(meta);
        row.appendChild(checkbox);
        row.appendChild(body);
        section.appendChild(row);
      });

      el.atpListWrap.appendChild(section);
    });
  }

  el.allTasksBtn.addEventListener('click', () => toggleAllTasksPanel());
  el.closeAllTasksBtn.addEventListener('click', () => toggleAllTasksPanel(false));

  document.querySelectorAll('.atp-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      allTasksFilter = btn.dataset.atpFilter;
      renderAllTasksPanel();
    });
  });

  // Periodically refresh All Tasks so tasks completed > 24h ago auto-hide live
  setInterval(() => {
    if (state.tasksPanelOpen) renderAllTasksPanel();
  }, 60 * 1000);

  // Dedicated page event bindings
  el.todoBackBtn.addEventListener('click', navigateHome);

  el.todoPageTitle.addEventListener('input', () => {
    if (!activePageRef) return;
    pushHistory(false);
    const data = getCellRef(activeChart(), activePageRef);
    data.text = el.todoPageTitle.value;
    syncMirroredCells(activePageRef);
    updateFocusBar();
    updateHeaderAndProgress();
    const crumbs = el.todoBreadcrumbs.querySelector('.crumb-current');
    if (crumbs) {
      const fallback =
        activePageRef.kind === 'action' ? `Subpart ${activePageRef.a + 1}` : `Pillar ${activePageRef.p + 1}`;
      crumbs.textContent = data.text.trim() || fallback;
    }
    persistState();
  });

  el.todoToggleDoneBtn.addEventListener('click', () => {
    if (!activePageRef || activePageRef.kind !== 'action') return;
    toggleActionDone(activePageRef);
    const data = getCellRef(activeChart(), activePageRef);
    el.todoToggleDoneBtn.classList.toggle('is-done', !!data.done);
    el.todoToggleDoneLabel.textContent = data.done ? 'Completed' : 'Mark complete';
  });

  // Target Date custom sticky calendar bindings
  function commitTodoPageDueFromInput() {
    if (!activePageRef) return;
    const raw = el.todoPageDue.value.trim();
    if (!raw) {
      const data = getCellRef(activeChart(), activePageRef);
      if (data.due) {
        pushHistory(true);
        data.due = '';
        syncMirroredCells(activePageRef);
        persistState();
      }
      return;
    }
    const iso = parseDisplayDate(raw);
    if (iso) {
      const [y, m] = iso.split('-').map(Number);
      setStickyCalendarPref(y, m - 1);
      pushHistory(true);
      const data = getCellRef(activeChart(), activePageRef);
      data.due = iso;
      el.todoPageDue.value = isoToDisplayDate(iso);
      syncMirroredCells(activePageRef);
      persistState();
    } else {
      const data = getCellRef(activeChart(), activePageRef);
      el.todoPageDue.value = isoToDisplayDate(data.due || '');
    }
  }

  el.todoPageDueBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openCalendarPopover(
      el.todoPageDue.parentElement,
      () => (activePageRef ? getCellRef(activeChart(), activePageRef)?.due || '' : ''),
      (iso) => {
        if (!activePageRef) return;
        pushHistory(true);
        const data = getCellRef(activeChart(), activePageRef);
        data.due = iso;
        el.todoPageDue.value = isoToDisplayDate(iso);
        syncMirroredCells(activePageRef);
        persistState();
      }
    );
  });

  el.todoPageDue.addEventListener('input', () => autoFormatDateTyping(el.todoPageDue));
  el.todoPageDue.addEventListener('focus', () => {
    if (!el.calendarPopover.hidden && activeCalendarTarget?.anchorEl === el.todoPageDue.parentElement) return;
    openCalendarPopover(
      el.todoPageDue.parentElement,
      () => (activePageRef ? getCellRef(activeChart(), activePageRef)?.due || '' : ''),
      (iso) => {
        if (!activePageRef) return;
        pushHistory(true);
        const data = getCellRef(activeChart(), activePageRef);
        data.due = iso;
        el.todoPageDue.value = isoToDisplayDate(iso);
        syncMirroredCells(activePageRef);
        persistState();
      }
    );
  });
  el.todoPageDue.addEventListener('blur', commitTodoPageDueFromInput);
  el.todoPageDue.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTodoPageDueFromInput();
      closeCalendarPopover();
      el.todoPageDue.blur();
    }
  });

  // Add Task due date custom sticky calendar bindings
  function commitTodoNewDueFromInput() {
    const raw = el.todoNewDue.value.trim();
    if (!raw) {
      todoNewDueIso = '';
      return;
    }
    const iso = parseDisplayDate(raw);
    if (iso) {
      todoNewDueIso = iso;
      el.todoNewDue.value = isoToDisplayDate(iso);
      const [y, m] = iso.split('-').map(Number);
      setStickyCalendarPref(y, m - 1);
    } else {
      el.todoNewDue.value = isoToDisplayDate(todoNewDueIso);
    }
  }

  function openNewDueCalendar() {
    openCalendarPopover(
      el.todoNewDue.parentElement,
      () => todoNewDueIso,
      (iso) => {
        todoNewDueIso = iso;
        el.todoNewDue.value = isoToDisplayDate(iso);
      }
    );
  }

  el.todoNewDueBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openNewDueCalendar();
  });
  el.todoNewDue.addEventListener('input', () => {
    autoFormatDateTyping(el.todoNewDue);
    const parsed = parseDisplayDate(el.todoNewDue.value);
    if (parsed) {
      todoNewDueIso = parsed;
      const [y, m] = parsed.split('-').map(Number);
      setStickyCalendarPref(y, m - 1);
      if (!el.calendarPopover.hidden && activeCalendarTarget?.anchorEl === el.todoNewDue.parentElement) {
        renderCalendarGrid();
      }
    }
  });
  el.todoNewDue.addEventListener('focus', () => {
    if (!el.calendarPopover.hidden && activeCalendarTarget?.anchorEl === el.todoNewDue.parentElement) return;
    openNewDueCalendar();
  });
  el.todoNewDue.addEventListener('blur', commitTodoNewDueFromInput);

  el.todoPageNotes.addEventListener('input', () => {
    if (!activePageRef) return;
    pushHistory(false);
    const data = getCellRef(activeChart(), activePageRef);
    data.notes = el.todoPageNotes.value;
    syncMirroredCells(activePageRef);
    persistState();
  });

  el.todoAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activePageRef) return;
    const text = el.todoNewInput.value.trim();
    if (!text) return;
    commitTodoNewDueFromInput();
    pushHistory(true);
    const data = getCellRef(activeChart(), activePageRef);
    ensureTodos(data).push({
      id: uid(),
      text,
      done: false,
      due: todoNewDueIso || '',
      createdAt: Date.now(),
    });
    el.todoNewInput.value = '';
    todoNewDueIso = '';
    el.todoNewDue.value = '';
    refreshDatePlaceholders();
    closeCalendarPopover();
    syncMirroredCells(activePageRef);
    persistState();
    renderTodoList();
    el.todoNewInput.focus();
  });

  document.querySelectorAll('.todo-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      todoFilter = btn.dataset.filter;
      renderTodoList();
    });
  });

  el.todoClearCompletedBtn.addEventListener('click', () => {
    if (!activePageRef) return;
    const data = getCellRef(activeChart(), activePageRef);
    const todos = ensureTodos(data);
    if (!todos.some((t) => t.done)) return;
    pushHistory(true);
    data.todos = todos.filter((t) => !t.done);
    syncMirroredCells(activePageRef);
    persistState();
    renderTodoList();
    showToast('Cleared completed tasks');
  });

  window.addEventListener('hashchange', () => {
    activePageRef = parseHashRoute();
    renderCurrentView();
  });

  /* ------------------------------------------------------------
     Inspector Drawer
     ------------------------------------------------------------ */
  function openInspector(ref) {
    const chart = activeChart();
    const data = getCellRef(chart, ref);
    if (!data) return;

    activeInspectorRef = ref;
    el.inspector.hidden = false;

    if (ref.kind === 'center') {
      el.inspectorTypeBadge.textContent = 'Main Goal';
      el.inspectorHeading.textContent = 'Center Focus';
      el.inspectorSyncNote.hidden = true;
      el.inspectorDoneRow.hidden = true;
      el.inspectorZoomBtn.hidden = state.viewMode === 'focus' && state.focusedBlock === 4;
      el.inspectorZoomBtn.textContent = 'Focus on Center 3×3 block';
      el.inspectorOpenPageBtn.hidden = true;
    } else if (ref.kind === 'pillar') {
      el.inspectorTypeBadge.textContent = `Pillar ${ref.p + 1}`;
      el.inspectorHeading.textContent = `${PILLAR_LABELS[ref.p]} Sub-Goal`;
      el.inspectorSyncNote.hidden = false;
      el.inspectorDoneRow.hidden = true;
      el.inspectorZoomBtn.hidden = false;
      el.inspectorZoomBtn.textContent = `Focus on Pillar ${ref.p + 1} block`;
      el.inspectorOpenPageBtn.hidden = false;
    } else {
      const pillarTitle = chart.pillars[ref.p].goal.text.trim() || `Pillar ${ref.p + 1}`;
      el.inspectorTypeBadge.textContent = pillarTitle;
      el.inspectorHeading.textContent = `Action Item ${ref.a + 1}`;
      el.inspectorSyncNote.hidden = true;
      el.inspectorDoneRow.hidden = false;
      el.inspectorZoomBtn.hidden = false;
      el.inspectorZoomBtn.textContent = `Focus on ${pillarTitle}`;
      el.inspectorOpenPageBtn.hidden = false;
    }

    el.inspectorText.value = data.text;
    el.inspectorDone.checked = !!data.done;
    el.inspectorDate.value = data.due || '';
    el.inspectorNotes.value = data.notes || '';
  }

  function closeInspector() {
    activeInspectorRef = null;
    el.inspector.hidden = true;
  }

  el.closeInspectorBtn.addEventListener('click', closeInspector);

  el.inspectorText.addEventListener('input', () => {
    if (!activeInspectorRef) return;
    pushHistory(false);
    const data = getCellRef(activeChart(), activeInspectorRef);
    data.text = el.inspectorText.value;
    syncMirroredCells(activeInspectorRef);
    updateHeaderAndProgress();
    updateFocusBar();
    persistState();
  });

  el.inspectorDone.addEventListener('change', () => {
    if (!activeInspectorRef || activeInspectorRef.kind !== 'action') return;
    pushHistory(true);
    const data = getCellRef(activeChart(), activeInspectorRef);
    data.done = el.inspectorDone.checked;
    syncMirroredCells(activeInspectorRef);
    updateHeaderAndProgress();
    updateFocusBar();
    persistState();
  });

  el.inspectorDate.addEventListener('change', () => {
    if (!activeInspectorRef) return;
    pushHistory(true);
    const data = getCellRef(activeChart(), activeInspectorRef);
    data.due = el.inspectorDate.value;
    syncMirroredCells(activeInspectorRef);
    persistState();
  });

  el.inspectorNotes.addEventListener('input', () => {
    if (!activeInspectorRef) return;
    pushHistory(false);
    const data = getCellRef(activeChart(), activeInspectorRef);
    data.notes = el.inspectorNotes.value;
    syncMirroredCells(activeInspectorRef);
    persistState();
  });

  el.inspectorOpenPageBtn.addEventListener('click', () => {
    if (!activeInspectorRef || activeInspectorRef.kind === 'center') return;
    navigateToCellPage(activeInspectorRef);
  });

  el.inspectorZoomBtn.addEventListener('click', () => {
    if (!activeInspectorRef) return;
    const slot = activeInspectorRef.kind === 'center' ? 4 : OUTER_POSITIONS[activeInspectorRef.p];
    setFocusedBlock(slot);
    state.viewMode = 'focus';
    applyThemeAndPrefs();
    persistState();
    requestAnimationFrame(resizeAllTextareas);
  });

  el.inspectorClearBtn.addEventListener('click', () => {
    if (!activeInspectorRef) return;
    pushHistory(true);
    const data = getCellRef(activeChart(), activeInspectorRef);
    data.text = '';
    data.done = false;
    data.notes = '';
    data.due = '';
    el.inspectorText.value = '';
    el.inspectorDone.checked = false;
    el.inspectorDate.value = '';
    el.inspectorNotes.value = '';
    syncMirroredCells(activeInspectorRef);
    updateHeaderAndProgress();
    updateFocusBar();
    persistState();
    showToast('Cell cleared');
  });

  /* ------------------------------------------------------------
     Chart Menu & Multi-Chart Management
     ------------------------------------------------------------ */
  function renderChartList() {
    el.chartList.innerHTML = '';
    state.charts
      .slice()
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .forEach((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chart-list-item';
        if (c.id === state.activeChartId) btn.classList.add('active');
        const { done } = countProgress(c);
        btn.innerHTML = `
          <span class="chart-list-name">${escapeHtml(c.title)}</span>
          <span class="chart-list-meta">${done}/64</span>
        `;
        btn.addEventListener('click', () => {
          state.activeChartId = c.id;
          closeAllPopovers();
          closeInspector();
          resetHistory();
          persistState();
          navigateHome();
          renderAll();
        });
        el.chartList.appendChild(btn);
      });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function closeAllPopovers() {
    el.chartMenu.hidden = true;
    el.chartMenuBtn.setAttribute('aria-expanded', 'false');
    el.exportMenu.hidden = true;
    el.exportMenuBtn.setAttribute('aria-expanded', 'false');
  }

  el.chartMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = el.chartMenu.hidden;
    closeAllPopovers();
    if (open) {
      renderChartList();
      el.chartMenu.hidden = false;
      el.chartMenuBtn.setAttribute('aria-expanded', 'true');
    }
  });

  el.exportMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = el.exportMenu.hidden;
    closeAllPopovers();
    if (open) {
      el.exportMenu.hidden = false;
      el.exportMenuBtn.setAttribute('aria-expanded', 'true');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.chart-switcher') && !e.target.closest('.export-wrapper')) {
      closeAllPopovers();
    }
  });

  function openPromptModal(title, initialValue, onSubmit) {
    el.promptModalTitle.textContent = title;
    el.promptInput.value = initialValue;
    promptCallback = onSubmit;
    el.promptModal.hidden = false;
    setTimeout(() => {
      el.promptInput.focus();
      el.promptInput.select();
    }, 20);
  }

  el.promptForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.promptInput.value.trim();
    if (!val) return;
    el.promptModal.hidden = true;
    if (promptCallback) {
      const cb = promptCallback;
      promptCallback = null;
      cb(val);
    }
  });

  el.newChartBtn.addEventListener('click', () => {
    closeAllPopovers();
    openPromptModal('New Blank Chart', 'New Mandala Chart', (name) => {
      const chart = createBlankChart(name);
      state.charts.push(chart);
      state.activeChartId = chart.id;
      state.viewMode = 'grid';
      closeInspector();
      resetHistory();
      persistState();
      navigateHome();
      renderAll();
      showToast(`Created "${name}"`);
    });
  });

  el.duplicateChartBtn.addEventListener('click', () => {
    closeAllPopovers();
    const cur = activeChart();
    const copy = cloneData(cur);
    copy.id = uid();
    copy.title = `${cur.title} (Copy)`;
    copy.updatedAt = Date.now();
    state.charts.push(copy);
    state.activeChartId = copy.id;
    resetHistory();
    persistState();
    navigateHome();
    renderAll();
    showToast('Chart duplicated');
  });

  el.renameChartBtn.addEventListener('click', () => {
    closeAllPopovers();
    const cur = activeChart();
    openPromptModal('Rename Chart', cur.title, (name) => {
      cur.title = name;
      persistState();
      updateHeaderAndProgress();
      showToast('Chart renamed');
    });
  });

  el.deleteChartBtn.addEventListener('click', () => {
    closeAllPopovers();
    if (state.charts.length <= 1) {
      if (confirm('Clear all cells in this chart?')) {
        pushHistory(true);
        const blank = createBlankChart('My Mandala Chart');
        state.charts = [blank];
        state.activeChartId = blank.id;
        closeInspector();
        persistState();
        navigateHome();
        renderAll();
        showToast('Chart cleared');
      }
      return;
    }
    const cur = activeChart();
    if (confirm(`Delete "${cur.title}"? This cannot be undone.`)) {
      state.charts = state.charts.filter((c) => c.id !== cur.id);
      state.activeChartId = state.charts[0].id;
      closeInspector();
      resetHistory();
      persistState();
      navigateHome();
      renderAll();
      showToast('Chart deleted');
    }
  });

  /* ------------------------------------------------------------
     Templates Modal
     ------------------------------------------------------------ */
  function openTemplatesModal() {
    closeAllPopovers();
    el.templateGrid.innerHTML = '';
    TEMPLATES.forEach((tpl) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'template-card';
      card.innerHTML = `
        <span class="template-tag">${escapeHtml(tpl.tag)}</span>
        <span class="template-name">${escapeHtml(tpl.name)}</span>
        <span class="template-desc">${escapeHtml(tpl.description)}</span>
      `;
      card.addEventListener('click', () => {
        const chart = createChartFromTemplate(tpl);
        state.charts.push(chart);
        state.activeChartId = chart.id;
        state.viewMode = 'grid';
        el.templatesModal.hidden = true;
        closeInspector();
        resetHistory();
        persistState();
        navigateHome();
        renderAll();
        showToast(`Loaded "${chart.title}"`);
      });
      el.templateGrid.appendChild(card);
    });
    el.templatesModal.hidden = false;
  }

  el.openTemplatesBtn.addEventListener('click', openTemplatesModal);
  el.hintTemplateBtn.addEventListener('click', openTemplatesModal);
  el.helpBtn.addEventListener('click', () => {
    el.helpModal.hidden = false;
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.close);
      if (modal) modal.hidden = true;
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  /* ------------------------------------------------------------
     Topbar Toggles & Global Shortcuts
     ------------------------------------------------------------ */
  el.viewGridBtn.addEventListener('click', () => {
    state.viewMode = 'grid';
    applyThemeAndPrefs();
    persistState();
    if (activePageRef) navigateHome();
    else requestAnimationFrame(resizeAllTextareas);
  });

  el.viewFocusBtn.addEventListener('click', () => {
    state.viewMode = 'focus';
    applyThemeAndPrefs();
    updateFocusBar();
    persistState();
    if (activePageRef) navigateHome();
    else requestAnimationFrame(resizeAllTextareas);
  });

  el.backToGridBtn.addEventListener('click', () => {
    state.viewMode = 'grid';
    applyThemeAndPrefs();
    persistState();
    requestAnimationFrame(resizeAllTextareas);
  });

  el.toggleColorsBtn.addEventListener('click', () => {
    state.showColors = !state.showColors;
    applyThemeAndPrefs();
    persistState();
  });

  el.themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyThemeAndPrefs();
    persistState();
  });

  el.undoBtn.addEventListener('click', undo);
  el.redoBtn.addEventListener('click', redo);

  window.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
      e.preventDefault();
      redo();
    } else if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => (m.hidden = true));
      closeAllPopovers();
      closeCalendarPopover();
    }
  });

  window.addEventListener('resize', resizeAllTextareas);

  /* ------------------------------------------------------------
     Export & Import (PNG Canvas, Print/PDF, JSON Backup)
     ------------------------------------------------------------ */
  el.printBtn.addEventListener('click', () => {
    closeAllPopovers();
    window.print();
  });

  el.exportJsonBtn.addEventListener('click', () => {
    closeAllPopovers();
    const chart = activeChart();
    const payload = {
      app: 'mandala-chart',
      version: 1,
      exportedAt: new Date().toISOString(),
      chart,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const slug = chart.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mandala-chart';
    triggerDownload(url, `${slug}.json`);
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded');
  });

  el.importJsonBtn.addEventListener('click', () => {
    closeAllPopovers();
    el.importFileInput.value = '';
    el.importFileInput.click();
  });

  el.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.chart || parsed;
        if (!incoming || !Array.isArray(incoming.pillars) || incoming.pillars.length !== 8 || !incoming.center) {
          throw new Error('Invalid Mandala Chart JSON structure.');
        }
        incoming.id = uid();
        incoming.updatedAt = Date.now();
        incoming.title = incoming.title || 'Imported Chart';
        state.charts.push(incoming);
        state.activeChartId = incoming.id;
        closeInspector();
        resetHistory();
        persistState();
        navigateHome();
        renderAll();
        showToast(`Imported "${incoming.title}"`);
      } catch (err) {
        alert('Could not import that file. Please choose a valid Mandala Chart JSON backup.');
      }
    };
    reader.readAsText(file);
  });

  el.exportPngBtn.addEventListener('click', () => {
    closeAllPopovers();
    exportChartAsPng();
  });

  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const lines = [];
    const paragraphs = String(text || '').split(/\r?\n/);
    paragraphs.forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines.push('');
        return;
      }
      let current = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = current + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
    });
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function exportChartAsPng() {
    const chart = activeChart();
    const width = 2400;
    const height = 1860;
    const padX = 70;
    const headerH = 128;
    const bottomPad = 56;
    const gridW = width - padX * 2;
    const gridH = height - headerH - bottomPad;
    const blockGap = 18;
    const cellGap = 6;
    const blockPad = 8;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Background paper
    ctx.fillStyle = '#f6f4ef';
    ctx.fillRect(0, 0, width, height);

    // Header
    ctx.fillStyle = '#1f1d1a';
    ctx.font = '700 46px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(chart.title, padX, 66);

    const { done, filled } = countProgress(chart);
    ctx.fillStyle = '#6c665d';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${filled} actions planned  ·  ${done} / 64 completed`, width - padX, 66);

    // Subtle divider line
    ctx.strokeStyle = '#dcd6ca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 104);
    ctx.lineTo(width - padX, 104);
    ctx.stroke();

    const blockW = (gridW - blockGap * 2) / 3;
    const blockH = (gridH - blockGap * 2) / 3;
    const cellW = (blockW - blockPad * 2 - cellGap * 2) / 3;
    const cellH = (blockH - blockPad * 2 - cellGap * 2) / 3;

    for (let blockSlot = 0; blockSlot < 9; blockSlot++) {
      const br = Math.floor(blockSlot / 3);
      const bc = blockSlot % 3;
      const bx = padX + bc * (blockW + blockGap);
      const by = headerH + br * (blockH + blockGap);
      const isCenterBlock = blockSlot === 4;
      const pIdx = isCenterBlock ? -1 : SLOT_TO_PILLAR[blockSlot];

      // Block background frame
      ctx.fillStyle = isCenterBlock || !state.showColors ? '#d8d2c7' : EXPORT_PALETTE[pIdx].border;
      roundRect(ctx, bx, by, blockW, blockH, 14);
      ctx.fill();

      for (let cellSlot = 0; cellSlot < 9; cellSlot++) {
        const cr = Math.floor(cellSlot / 3);
        const cc = cellSlot % 3;
        const cx = bx + blockPad + cc * (cellW + cellGap);
        const cy = by + blockPad + cr * (cellH + cellGap);

        let bg = '#ffffff';
        let textColor = '#1f1d1a';
        let fontWeight = '500';
        let fontSize = 18;
        let data;

        if (isCenterBlock) {
          if (cellSlot === 4) {
            bg = '#22382f';
            textColor = '#f9f7f2';
            fontWeight = '700';
            fontSize = 22;
            data = chart.center;
          } else {
            const cp = SLOT_TO_PILLAR[cellSlot];
            bg = state.showColors ? EXPORT_PALETTE[cp].bg : '#fbfaf7';
            textColor = state.showColors ? EXPORT_PALETTE[cp].accent : '#1f1d1a';
            fontWeight = '700';
            fontSize = 20;
            data = chart.pillars[cp].goal;
          }
        } else {
          if (cellSlot === 4) {
            bg = state.showColors ? EXPORT_PALETTE[pIdx].bg : '#fbfaf7';
            textColor = state.showColors ? EXPORT_PALETTE[pIdx].accent : '#1f1d1a';
            fontWeight = '700';
            fontSize = 20;
            data = chart.pillars[pIdx].goal;
          } else {
            const aIdx = SLOT_TO_PILLAR[cellSlot];
            bg = state.showColors ? EXPORT_PALETTE[pIdx].cell : '#ffffff';
            data = chart.pillars[pIdx].actions[aIdx];
            if (data.done) textColor = '#8d877d';
          }
        }

        ctx.fillStyle = bg;
        roundRect(ctx, cx, cy, cellW, cellH, 8);
        ctx.fill();

        const txt = (data.text || '').trim();
        if (txt) {
          ctx.fillStyle = textColor;
          ctx.font = `${fontWeight} ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const lines = wrapCanvasText(ctx, txt, cellW - 22).slice(0, 5);
          const lineH = fontSize * 1.28;
          const totalH = lines.length * lineH;
          const startY = cy + cellH / 2 - totalH / 2 + lineH / 2;
          lines.forEach((line, i) => {
            const ly = startY + i * lineH;
            ctx.fillText(line, cx + cellW / 2, ly);
            if (data.done) {
              const lw = ctx.measureText(line).width;
              ctx.strokeStyle = '#979084';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(cx + cellW / 2 - lw / 2, ly);
              ctx.lineTo(cx + cellW / 2 + lw / 2, ly);
              ctx.stroke();
            }
          });
        }
      }
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const slug = chart.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mandala-chart';
      triggerDownload(url, `${slug}.png`);
      URL.revokeObjectURL(url);
      showToast('PNG image downloaded');
    }, 'image/png');
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */
  loadState();
  initCalendarControls();
  refreshDatePlaceholders();
  activePageRef = parseHashRoute();
  renderAll();
})();
