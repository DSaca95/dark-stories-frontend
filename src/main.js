import "./style.css";

const API_BASE_URL = "https://dark-stories-api.onrender.com/api";

let state = {
  allStories: [],
  currentStory: null,
  currentLang: localStorage.getItem("darkStoriesLang") || "hu",
  activeView: "play",
  revealedHints: 0,
  solvedStoryIds:
    JSON.parse(localStorage.getItem("darkStoriesSolvedIds")) || [],
  resetConfirmActive: false,
  resetTimeout: null,
  filters: {
    search: "",
    category: "",
    difficulty: "",
    sort: "id-asc",
  },
};

const translations = {
  hu: {
    nextBtn: "Következő lap",
    tapSolve: "Koppints a megoldáshoz",
    tapBack: "Vissza a kártyához",
    solutionTitle: "Megoldás",
    hintsTitle: "Segítség a mesélőnek:",
    hintBtn: "Tipp kérése",
    solvedBtn: "Megoldottuk!",
    drawerTitle: "Megoldott lapok",
    resetBtn: "Játék visszaállítása",
    resetConfirm: "Biztosan? Kattints újra!",
    emptySolved: "Még nincs megoldott lapod.",
    noMoreStories: "Minden lapot megoldottál! Kezdheted elölről.",
    rulesTitle: "Játékszabály",
    loadingText: "Történetek betöltése a sötét archívumból...",
    searchPlaceholder: "Keresés...",
    allCategories: "Összes kategória",
    allDifficulties: "Összes nehézség",
    sortIdAsc: "Azonosító (Növekvő)",
    sortIdDesc: "Azonosító (Csökkenő)",
    sortTitleAsc: "Cím szerint (A-Z)",
    sortTitleDesc: "Cím szerint (Z-A)",
    rules: [
      "Válasszatok egy <strong>Mesélőt</strong>, aki kézben tartja a telefont. Ő látja a kártya hátoldalát, a megoldást és a titkos tippeket id.",
      "A Mesélő felolvassa a kártya előlapján lévő rejtélyes <strong>feladványt</strong> a Nyomozóknak.",
      "A Nyomozók kérdéseket tesznek fel, amelyekre a Mesélő kizárólag <strong>„Igen”-nel, „Nem”-mel</strong> vagy <strong>„Nem releváns”-szal</strong> felelhet.",
      "A játék célja, hogy közös logikázással darabról darabra rekonstruáljátok a teljes, sötét történetet!",
    ],
    difficultyText: { easy: "Könnyű", medium: "Közepes", hard: "Nehéz" },
    badgeNew: "Új",
    badgeSolved: "Megoldva",
  },

  en: {
    nextBtn: "Next Card",
    tapSolve: "Tap to reveal solution",
    tapBack: "Back to card riddle",
    solutionTitle: "Solution",
    hintsTitle: "Host hints:",
    hintBtn: "Get Hint",
    solvedBtn: "Solved!",
    drawerTitle: "Solved Cards",
    resetBtn: "Reset Progress",
    resetConfirm: "Are you sure? Tap again!",
    emptySolved: "No solved cards yet.",
    noMoreStories: "You've solved every story! Reset to play again.",
    rulesTitle: "Rules of the Game",
    loadingText: "Loading stories from the dark archives...",
    searchPlaceholder: "Search...",
    allCategories: "All Categories",
    allDifficulties: "All Difficulties",
    sortIdAsc: "ID (Ascending)",
    sortIdDesc: "ID (Descending)",
    sortTitleAsc: "Title (A-Z)",
    sortTitleDesc: "Title (Z-A)",
    rules: [
      "Choose a <strong>Narrator</strong> to hold the device. They will see the back of the card, the solution, and the secret host hints.",
      "The Narrator reads the mysterious <strong>riddle</strong> on the front of the card aloud to the Investigators.",
      "The Investigators ask questions. The Narrator can only answer with <strong>'Yes', 'No',</strong> or <strong>'Irrelevant'</strong>.",
      "Work together to reconstruct the full, dark story piece by piece!",
    ],
    difficultyText: { easy: "Easy", medium: "Medium", hard: "Hard" },
    badgeNew: "New",
    badgeSolved: "Solved",
  },
};

const skullSVG = {
  active: `<svg class="active" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 640 640"><path d="M480 491.4C538.5 447.4 576 379.8 576 304C576 171.5 461.4 64 320 64C178.6 64 64 171.5 64 304C64 379.8 101.5 447.4 160 491.4L160 528C160 554.5 181.5 576 208 576L240 576L240 536C240 522.7 250.7 512 264 512C277.3 512 288 522.7 288 536L288 576L352 576L352 536C352 522.7 362.7 512 376 512C389.3 512 400 522.7 400 536L400 576L432 576C458.5 576 480 554.5 480 528L480 491.4zM160 320C160 284.7 188.7 256 224 256C259.3 256 288 284.7 288 320C288 355.3 259.3 384 224 384C188.7 384 160 355.3 160 320zM416 256C451.3 256 480 284.7 480 320C480 355.3 451.3 384 416 384C380.7 384 352 355.3 352 320C352 284.7 380.7 256 416 256z"/></svg>`,
  inactive: `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 640 640"><path d="M480 491.4C538.5 447.4 576 379.8 576 304C576 171.5 461.4 64 320 64C178.6 64 64 171.5 64 304C64 379.8 101.5 447.4 160 491.4L160 528C160 554.5 181.5 576 208 576L240 576L240 536C240 522.7 250.7 512 264 512C277.3 512 288 522.7 288 536L288 576L352 576L352 536C352 522.7 362.7 512 376 512C389.3 512 400 522.7 400 536L400 576L432 576C458.5 576 480 554.5 480 528L480 491.4zM160 320C160 284.7 188.7 256 224 256C259.3 256 288 284.7 288 320C288 355.3 259.3 384 224 384C188.7 384 160 355.3 160 320zM416 256C451.3 256 480 284.7 480 320C480 355.3 451.3 384 416 384C380.7 384 352 355.3 352 320C352 284.7 380.7 256 416 256z" opacity="0.18"/></svg>`
};

window.addEventListener('DOMContentLoaded', async () => {
  updateSolvedUI();
  await loadAllStoriesFromAPI();
  populateCategoryFilter();
  initEventListeners();
  initMagnetButtons();
  handleRulesModal();
  getUnsolvedRandomStory();
});

// Mágneses gomb logika
const initMagnetButtons = () => {
  const targets = document.querySelectorAll('.btn-primary, .btn-success, .hint-action-btn, .icon-btn, .btn-danger');

  targets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      
      // Egér távolsága a gomb középpontjától
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Maximális elmozdulás pixelben
      const maxMove = 10;
      const moveX = (x / rect.width) * maxMove;
      const moveY = (y / rect.height) * maxMove;
      
      btn.style.transform = `translate(${moveX}px, ${moveY}px)`;
      
      // A belső ikon / szöveg még egy picit elmozdul a 3D hatás kedvéért (parallaxis)
      const innerContent = btn.querySelector('.btn-content, svg, span');
      if (innerContent) {
        innerContent.style.transform = `translate(${moveX * 0.3}px, ${moveY * 0.3}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
      const innerContent = btn.querySelector('.btn-content, svg, span');
      if (innerContent) {
        innerContent.style.transform = 'translate(0, 0)';
      }
    });
  });
};

const initEventListeners = () => {
  document.getElementById('tab-play')?.addEventListener('click', () => switchView('play'));
  document.getElementById('tab-library')?.addEventListener('click', () => switchView('library'));

  document.getElementById('lang-hu')?.addEventListener('click', () => setLanguage('hu'));
  document.getElementById('lang-en')?.addEventListener('click', () => setLanguage('en'));

  document.getElementById('btn-rules')?.addEventListener('click', toggleRules);
  document.getElementById('btn-drawer')?.addEventListener('click', toggleDrawer);

  document.getElementById('next-btn')?.addEventListener('click', getUnsolvedRandomStory);
  document.getElementById('card-container')?.addEventListener('click', toggleFlip);
  document.getElementById('hint-trigger-btn')?.addEventListener('click', revealNextHint);
  document.getElementById('btn-solve')?.addEventListener('click', markAsSolved);

  document.getElementById('search-input')?.addEventListener('input', handleFiltersChange);
  document.getElementById('filter-category')?.addEventListener('change', handleFiltersChange);
  document.getElementById('filter-difficulty')?.addEventListener('change', handleFiltersChange);
  document.getElementById('filter-sort')?.addEventListener('change', handleFiltersChange);

  document.getElementById('drawer-overlay')?.addEventListener('click', toggleDrawer);
  document.getElementById('drawer-close')?.addEventListener('click', toggleDrawer);
  document.getElementById('label-reset-btn')?.addEventListener('click', resetProgress);

  document.getElementById('rules-overlay')?.addEventListener('click', toggleRules);
  document.getElementById('rules-close')?.addEventListener('click', toggleRules);
  document.querySelector('.rules-card')?.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  document.getElementById('solved-list')?.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('.remove-solved-btn');
    if (removeBtn) {
        event.stopPropagation();
        const id = parseInt(removeBtn.dataset.id, 10);
        removeSingleSolved(id);
    }
  });
};

const loadAllStoriesFromAPI = async () => {
  const loadingScreen = document.getElementById('loading-screen');
  try {
    const response = await fetch(`${API_BASE_URL}/stories?limit=1000&includeSolution=true`);
    if (!response.ok) throw new Error('API error');

    const data = await response.json();
    state.allStories = data.data || data;
  } catch (error) {
    console.error('Error during loading data:', error);
    const loadingText = document.getElementById('loading-text');
    if (loadingText) {
      loadingText.innerText = 'Hiba történt az archívum letöltésekor. Kérjük, frissítsd az oldalt.';
    }
  } finally {
    loadingScreen?.classList.add('hidden');
  }
};

const populateCategoryFilter = () => {
  const categorySelect = document.getElementById('filter-category');
  if (!categorySelect) return;
  
  const categories = [...new Set(state.allStories.map(s => s.category))];

  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    categorySelect.appendChild(option);
  });
};

const getUnsolvedRandomStory = () => {
  const unsolvedStories = state.allStories.filter(story => !state.solvedStoryIds.includes(story.id));

  const cardElement = document.getElementById('story-card');
  if (cardElement?.classList.contains('flipped')) {
    cardElement.classList.remove('flipped');
  }

  if (unsolvedStories.length === 0) {
    showNoMoreStoriesState();
    return;
  }

  const randomIndex = Math.floor(Math.random() * unsolvedStories.length);
  state.currentStory = unsolvedStories[randomIndex];

  renderStoryCard(state.currentStory);
};

const renderStoryCard = (story) => {
  if (!story) return;

  const lang = state.currentLang;
  const storyData = story[lang] || story['hu']; 

  const frontId = document.getElementById('front-id');
  if (frontId) frontId.innerText = `#${String(story.id).padStart(2, '0')}`;
    
  const categoryElement = document.getElementById('front-category');
  if (categoryElement) categoryElement.innerText = story.category;
    
  const storyCard = document.getElementById('story-card');
  if (storyCard) {
    const catColor = `var(--color-${story.category}, var(--color-accent))`;
    storyCard.style.setProperty('--category-color', catColor);
  }

  const diffText = translations[lang].difficultyText[story.difficulty] || story.difficulty;
  const frontDiffText = document.getElementById('front-difficulty-text');
  if (frontDiffText) frontDiffText.innerText = diffText;
  
  const skullsContainer = document.getElementById('front-difficulty');
  if (skullsContainer) {
    skullsContainer.innerHTML = '';
    const skullCount = story.difficulty === 'easy' ? 1 : story.difficulty === 'medium' ? 2 : 3;
      
    for (let i = 1; i <= 3; i++) {
        skullsContainer.innerHTML += i <= skullCount ? skullSVG.active : skullSVG.inactive;
    }
  }

  const frontTitle = document.getElementById('front-title');
  if (frontTitle) frontTitle.innerText = storyData.title;
  
  const frontRiddle = document.getElementById('front-riddle');
  if (frontRiddle) frontRiddle.innerText = storyData.riddle;
  
  const backSolution = document.getElementById('back-solution');
  if (backSolution) backSolution.innerText = storyData.solution;

  state.revealedHints = 0;
  const hintsList = document.getElementById('hints-list');
  if (hintsList) hintsList.innerHTML = '';
    
  const totalHints = storyData.host_hints ? storyData.host_hints.length : 0;
  const hintCounter = document.getElementById('hint-counter');
  if (hintCounter) hintCounter.innerText = totalHints;
    
  const hintBtn = document.getElementById('hint-trigger-btn');
  if (hintBtn) hintBtn.disabled = totalHints === 0;
};

const showNoMoreStoriesState = () => {
  const frontId = document.getElementById('front-id');
  if (frontId) frontId.innerText = "#--";
  
  const frontCat = document.getElementById('front-category');
  if (frontCat) frontCat.innerText = "SYSTEM";
  
  const frontDiffText = document.getElementById('front-difficulty-text');
  if (frontDiffText) frontDiffText.innerText = "";
  
  const frontDiff = document.getElementById('front-difficulty');
  if (frontDiff) frontDiff.innerHTML = "";
  
  const frontTitle = document.getElementById('front-title');
  if (frontTitle) frontTitle.innerText = "Game Over";
  
  const frontRiddle = document.getElementById('front-riddle');
  if (frontRiddle) frontRiddle.innerText = translations[state.currentLang].noMoreStories;
    
  const hintTrigger = document.getElementById('hint-trigger-btn');
  if (hintTrigger) hintTrigger.disabled = true;
  
  const btnSolve = document.getElementById('btn-solve');
  if (btnSolve) btnSolve.disabled = true;
};

const switchView = (view) => {
  state.activeView = view;
    
  document.getElementById('tab-play')?.classList.toggle('active', view === 'play');
  document.getElementById('tab-library')?.classList.toggle('active', view === 'library');
    
  document.getElementById('view-play')?.classList.toggle('active', view === 'play');
  document.getElementById('view-library')?.classList.toggle('active', view === 'library');
    
  if (view === 'library') {
      renderLibraryGrid();
  }
};

const renderLibraryGrid = () => {
  const grid = document.getElementById('library-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const lang = state.currentLang;
  const { search, category, difficulty, sort } = state.filters;

  let filtered = state.allStories.filter(story => {
      const storyData = story[lang] || story['hu'];
        
      const matchesSearch = !search || 
          storyData.title.toLowerCase().includes(search.toLowerCase()) || 
          storyData.riddle.toLowerCase().includes(search.toLowerCase());
            
      const matchesCategory = !category || story.category === category;
      const matchesDifficulty = !difficulty || story.difficulty === difficulty;

      return matchesSearch && matchesCategory && matchesDifficulty;
  });

  filtered.sort((a, b) => {
    const titleA = (a[lang] || a['hu']).title;
    const titleB = (b[lang] || b['hu']).title;

    if (sort === 'id-asc') return a.id - b.id;
    if (sort === 'id-desc') return b.id - a.id;
    if (sort === 'title-asc') return titleA.localeCompare(titleB);
    if (sort === 'title-desc') return titleB.localeCompare(titleA);
    return 0;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-state">Nincs találat a megadott szűrők alapján.</p>`;
    return;
  }

  filtered.forEach(story => {
    const storyData = story[lang] || story['hu'];
    const isSolved = state.solvedStoryIds.includes(story.id);
      
    const card = document.createElement('div');
    card.className = 'preview-card';
    card.style.setProperty('--category-color', `var(--color-${story.category}, var(--color-accent))`);

    card.addEventListener('click', () => loadAndPlayStory(story.id));

    const badgeClass = isSolved ? 'solved' : 'new';
    const badgeText = isSolved ? translations[lang].badgeSolved : translations[lang].badgeNew;

    card.innerHTML = `
        <div class="preview-card-header">
            <span class="category-tag">${story.category}</span>
            <span class="story-id">#${String(story.id).padStart(2, '0')}</span>
        </div>
        <h3 class="preview-card-title">${storyData.title}</h3>
        <div class="preview-card-footer">
            <span class="difficulty-text">${translations[lang].difficultyText[story.difficulty]}</span>
            <span class="status-badge ${badgeClass}">${badgeText}</span>
        </div>
    `;
    grid.appendChild(card);
  });
};

const handleFiltersChange = () => {
  state.filters.search = document.getElementById('search-input')?.value || "";
  state.filters.category = document.getElementById('filter-category')?.value || "";
  state.filters.difficulty = document.getElementById('filter-difficulty')?.value || "";
  state.filters.sort = document.getElementById('filter-sort')?.value || "id-asc";
    
  renderLibraryGrid();
};

const loadAndPlayStory = (id) => {
  const selected = state.allStories.find(s => s.id === id);
  if (selected) {
      state.currentStory = selected;
      renderStoryCard(selected);
      switchView('play');
  }
};

const markAsSolved = (event) => {
  if (event) event.stopPropagation();
  if (!state.currentStory) return;

  if (!state.solvedStoryIds.includes(state.currentStory.id)) {
    state.solvedStoryIds.push(state.currentStory.id);
    localStorage.setItem('darkStoriesSolvedIds', JSON.stringify(state.solvedStoryIds));
    updateSolvedUI();
  }

  getUnsolvedRandomStory();
};

const updateSolvedUI = () => {
  const solvedCount = state.solvedStoryIds.length;
  const drawerTitle = document.getElementById('label-drawer-title');
  if (drawerTitle) {
    drawerTitle.innerText = `${translations[state.currentLang].drawerTitle} (${solvedCount})`;
  }

  const solvedList = document.getElementById('solved-list');
  if (!solvedList) return;
  solvedList.innerHTML = '';

  if (solvedCount === 0) {
    solvedList.innerHTML = `<li class="empty-state">${translations[state.currentLang].emptySolved}</li>`;
    return;
  }

  state.solvedStoryIds.forEach(id => {
    const story = state.allStories.find(s => s.id === id);
    if (story) {
      const lang = state.currentLang;
      const storyData = story[lang] || story['hu'];

      const li = document.createElement('li');
      li.className = 'solved-item';

      li.innerHTML = `
        <span>#${String(story.id).padStart(2, '0')} - ${storyData.title}</span>
        <button class="drawer-close remove-solved-btn" style="font-size: 1.1rem" data-id="${story.id}">&times;</button>
       `;
       solvedList.appendChild(li);
    }
  });
};

const removeSingleSolved = (id) => {
  state.solvedStoryIds = state.solvedStoryIds.filter(item => item !== id);
  localStorage.setItem('darkStoriesSolvedIds', JSON.stringify(state.solvedStoryIds));
  updateSolvedUI();

  if (state.activeView === 'library') renderLibraryGrid();
};

const resetProgress = () => {
  const resetBtn = document.getElementById('label-reset-btn');
  if (!resetBtn) return;

  if (!state.resetConfirmActive) {
    state.resetConfirmActive = true;
    resetBtn.innerText = translations[state.currentLang].resetConfirm;
    resetBtn.style.borderColor = "var(--color-tragic)";
    resetBtn.style.backgroundColor = "rgba(230, 57, 70, 0.1)";

    state.resetTimeout = setTimeout(() => {
      resetConfirmResetState();
    }, 3000);
  } else  {
    clearTimeout(state.resetTimeout);
    state.solvedStoryIds = [];
    localStorage.removeItem('darkStoriesSolvedIds');
    resetConfirmResetState();
    updateSolvedUI();
    getUnsolvedRandomStory();
    if (state.activeView === 'library') renderLibraryGrid();
    toggleDrawer();
  }
};

const resetConfirmResetState = () => {
  state.resetConfirmActive = false;
  const resetBtn = document.getElementById('label-reset-btn');
  if (resetBtn) {
    resetBtn.innerText = translations[state.currentLang].resetBtn;
    resetBtn.style.background = 'transparent';
  }
};

const revealNextHint = (event) => {
  if (event) event.stopPropagation();
  if (!state.currentStory) return;

  const lang = state.currentLang;
  const storyData = state.currentStory[lang] || state.currentStory['hu'];
  const hints = storyData.host_hints || [];

  if (state.revealedHints < hints.length) {
    const hintList = document.getElementById('hints-list');
    if (hintList) {
      const li = document.createElement('li');
      li.innerText = hints[state.revealedHints];
      hintList.appendChild(li);
    }

    state.revealedHints++;
    const remaining = hints.length - state.revealedHints;
    const hintCounter = document.getElementById('hint-counter');
    if (hintCounter) {
      hintCounter.innerText = remaining;
    }

    if (remaining === 0) {
      const hintTrigger = document.getElementById('hint-trigger-btn');
      if (hintTrigger) hintTrigger.disabled = true;
    }
  }
};

const setLanguage = (lang) => {
  state.currentLang = lang;
  localStorage.setItem('darkStoriesLang', lang);

  document.getElementById('lang-hu')?.classList.toggle('active', lang === 'hu');
  document.getElementById('lang-en')?.classList.toggle('active', lang === 'en');

  const safeSetText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
  };

  safeSetText('label-next-btn', translations[lang].nextBtn);
  safeSetText('label-tap-solve', translations[lang].tapSolve);
  safeSetText('label-solution-title', translations[lang].solutionTitle);
  safeSetText('label-hints-title', translations[lang].hintsTitle);
  safeSetText('label-hint-btn', translations[lang].hintBtn);
  safeSetText('label-solved-btn', translations[lang].solvedBtn);
  safeSetText('label-reset-btn', translations[lang].resetBtn);
  safeSetText('label-rules-title', translations[lang].rulesTitle);
  safeSetText('label-tap-back', translations[lang].tapBack);

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.placeholder = translations[lang].searchPlaceholder;
  
  const filterCat = document.getElementById('filter-category');
  if (filterCat && filterCat.options[0]) filterCat.options[0].text = translations[lang].allCategories;
  
  const filterDiff = document.getElementById('filter-difficulty');
  if (filterDiff && filterDiff.options[0]) filterDiff.options[0].text = translations[lang].allDifficulties;
  
  const filterSort = document.getElementById('filter-sort');
  if (filterSort) {
    if (filterSort.options[0]) filterSort.options[0].text = translations[lang].sortIdAsc;
    if (filterSort.options[1]) filterSort.options[1].text = translations[lang].sortIdDesc;
    if (filterSort.options[2]) filterSort.options[2].text = translations[lang].sortTitleAsc;
    if (filterSort.options[3]) filterSort.options[3].text = translations[lang].sortTitleDesc;
  }

  const rulesList = document.getElementById('rules-list');
  if (rulesList) {
    rulesList.innerHTML = '';
    translations[lang].rules.forEach(rule => {
        const li = document.createElement('li');
        li.innerHTML = rule;
        rulesList.appendChild(li);
    });
  }

  updateSolvedUI();
  if (state.currentStory) {
      renderStoryCard(state.currentStory);
  }
  if (state.activeView === 'library') {
      renderLibraryGrid();
  }
};

const toggleFlip = (event) => {
  if (event.target.closest('button') || event.target.closest('.hints-section')) return;
  document.getElementById('story-card')?.classList.toggle('flipped');
};

const toggleDrawer = () => {
  document.getElementById('drawer-overlay')?.classList.toggle('open');
  document.getElementById('drawer')?.classList.toggle('open');
};

const toggleRules = () => {
  document.getElementById('rules-overlay')?.classList.toggle('open');
};

const handleRulesModal = () => {
  const rulesToggleBtn = document.getElementById('rules-toggle-btn');
  const rulesModal = document.getElementById('rules-modal');
  const rulesCloseBtn = document.getElementById('rules-close-btn');

  if (rulesToggleBtn && rulesModal && rulesCloseBtn) {
    rulesToggleBtn.addEventListener('click', () => {
        rulesModal.classList.remove('hidden');
    });

    rulesCloseBtn.addEventListener('click', () => {
        rulesModal.classList.add('hidden');
    });

    rulesModal.addEventListener('click', (event) => {
        if (event.target === rulesModal) {
            rulesModal.classList.add('hidden');
        }
    });
  }
}