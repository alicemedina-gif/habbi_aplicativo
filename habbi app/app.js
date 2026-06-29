document.addEventListener('DOMContentLoaded', () => {
  // Navigation State
  let currentScreen = 1;
  const totalScreens = 29;

  // Selected Data State
  const userState = {
    motivations: [],
    patterns: [],
    mood: null,
    sosUrge: 7, // Highlighted 7 in mockup Screen 12
    sosContext: 'Casa',
    sosTime: '3 min',
    selectedIntervention: 'Respiração 4-6', 
    groundingCheckedCount: 0,
    
    // Stats matching the mockups
    daysClean: 15,
    todayMeta: 11,
    todayLogged: 8,
    metaExceededModalShown: false,
    isGameActive: false,
    
    // Calendar days lists
    successDaysList: [8, 9, 20, 24],
    relapseDaysList: [17],
    warningDaysList: [22, 23, 25],
    
    historyEvents: [
      { id: 1, type: 'sucesso', title: '✅ Não fumei', time: 'Hoje, 10:15', desc: 'Registrado com foco em presença.', detail: 'O usuário reforçou o compromisso com o dia livre escolhendo não fumar ao sentir um gatilho de tédio.' },
      { id: 2, type: 'recaída', title: '🚬 Fumei', time: 'Ontem, 21:40', desc: 'Registrado com foco em aprendizado.', detail: 'Ocorreu após o jantar. Identificou-se a necessidade de substituir o hábito pós-refeição por uma caminhada leve ou chá morno.' },
      { id: 3, type: 'sucesso', title: '⚠️ Tive vontade', time: '20 Jun, 14:00', desc: 'Superado usando Respiração Quadrada.', detail: 'Gatilho: Reunião estressante de trabalho. A respiração quadrada acalmou a atividade simpática em 3 minutos.' }
    ],

    // Savings State
    packPrice: 10.00,
    totalSavings: 56.00,
    cigarettesAvoided: 112,
    savingsHistory: [
      { id: 1, title: 'Dia limpo (Meta cumprida)', date: 'Ontem', time: '21:00', quantity: 12 },
      { id: 2, title: 'Cigarro evitado', date: '21 Jun', time: '14:30', quantity: 1 },
      { id: 3, title: 'Dia limpo (Meta cumprida)', date: '20 Jun', time: '21:00', quantity: 12 }
    ]
  };

  // Selectors
  const screenElements = document.querySelectorAll('.screen');
  const sidebarItems = document.querySelectorAll('.menu-item');
  const bottomNav = document.getElementById('bottom-nav');
  const navItems = document.querySelectorAll('.nav-item');
  const statusBar = document.getElementById('status-bar');

  // Bottom Navigation Bar mapping
  const tabMapping = {
    'nav-home': 10,
    'nav-calendar': 16,
    'nav-sos': 12,
    'nav-savings': 29,
    'nav-tools': 14,
    'nav-profile': 21
  };

  // Function to show toast notice
  function showToast(message) {
    const toast = document.getElementById('toast-notice');
    if (!toast) return;
    toast.querySelector('.toast-message').innerText = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // Function to transition to a screen
  function showScreen(screenNum) {
    if (screenNum < 1 || screenNum > totalScreens) return;
    
    currentScreen = screenNum;
    localStorage.setItem('habbi-current-screen', screenNum);

    // Toggle active screen element
    screenElements.forEach(screen => {
      screen.classList.remove('active');
      if (parseInt(screen.dataset.screen) === screenNum) {
        screen.classList.add('active');
        screen.scrollTop = 0;
      }
    });

    // Toggle active sidebar menu item
    sidebarItems.forEach(item => {
      item.classList.remove('active');
      if (parseInt(item.dataset.screen) === screenNum) {
        item.classList.add('active');
        item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });

    // Show/Hide App Bottom Navigation Bar
    const hideBottomBarScreens = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 17, 19, 20, 22, 23, 24, 25, 26, 27, 28];
    if (hideBottomBarScreens.includes(screenNum)) {
      bottomNav.style.display = 'none';
    } else {
      bottomNav.style.display = 'flex';
      
      // Update Bottom Bar Active Item
      navItems.forEach(item => item.classList.remove('active'));
      if (screenNum === 10) {
        document.getElementById('nav-home').classList.add('active');
      } else if (screenNum === 16) {
        document.getElementById('nav-calendar').classList.add('active');
      } else if (screenNum === 12) {
        document.getElementById('nav-sos').classList.add('active');
      } else if (screenNum === 14 || screenNum === 15) {
        document.getElementById('nav-tools').classList.add('active');
      } else if (screenNum === 21) {
        document.getElementById('nav-profile').classList.add('active');
      }
    }

    // Adjust status bar text color for dark background screen
    if (screenNum === 1 || screenNum === 2) {
      statusBar.classList.add('white-text');
    } else {
      statusBar.classList.remove('white-text');
    }

    // Trigger screen-specific entry logic
    handleScreenEntry(screenNum);
  }

  // Handle specific logic when screen displays
  function handleScreenEntry(screenNum) {
    // Screen 1: Splash Screen - Auto transition to Screen 2 after 1.8s
    if (screenNum === 1) {
      setTimeout(() => {
        if (currentScreen === 1) showScreen(2);
      }, 1800);
    }

    // Screen 10: Home
    if (screenNum === 10) {
      updateHomeScreen();
    }

    // Screen 13: SOS Intervenção (Execution)
    if (screenNum === 13) {
      initInterventionScreen();
    }

    // Screen 16: Calendário
    if (screenNum === 16) {
      generateCalendar();
    }

    // Screen 28: Minha Conta
    if (screenNum === 28) {
      const nameField = document.getElementById('edit-account-name');
      const emailField = document.getElementById('edit-account-email');
      const passField = document.getElementById('edit-account-password');
      const metaField = document.getElementById('edit-account-meta');
      const packPriceField = document.getElementById('edit-account-pack-price');
      if (nameField) nameField.value = userState.name || '';
      if (emailField) emailField.value = userState.email || '';
      if (passField) passField.value = '';
      if (metaField) metaField.value = userState.todayMeta || 11;
      if (packPriceField) packPriceField.value = userState.packPrice ? userState.packPrice.toFixed(2) : '10.00';
    }

    // Screen 29: Economia
    if (screenNum === 29) {
      updateSavingsDisplay();
    }
  }

  // Update Savings Displays
  function updateSavingsDisplay() {
    const navValEl = document.getElementById('nav-savings-label');
    const totalValEl = document.getElementById('savings-total-value');
    const compTextEl = document.getElementById('savings-comparison-text');
    const historyContainer = document.getElementById('savings-history-container');
    const statsSavedEl = document.getElementById('stats-total-saved');
    const statsCigsEl = document.getElementById('stats-cigs-avoided');

    const costPerCig = userState.packPrice / 20;
    userState.totalSavings = userState.cigarettesAvoided * costPerCig;

    const formattedVal = `R$ ${userState.totalSavings.toFixed(2).replace('.', ',')}`;

    if (navValEl) navValEl.innerText = formattedVal;
    if (totalValEl) totalValEl.innerText = formattedVal;
    if (statsSavedEl) statsSavedEl.innerText = `R$ ${Math.round(userState.totalSavings)}`;
    if (statsCigsEl) statsCigsEl.innerText = userState.cigarettesAvoided;

    const topSavingsTexts = document.querySelectorAll('.top-savings-value-text');
    topSavingsTexts.forEach(el => el.innerText = formattedVal);

    // Update comparison text
    if (compTextEl) {
      const val = userState.totalSavings;
      let msg = '';
      if (val < 50) {
        msg = `Com <strong>${formattedVal}</strong> economizados, você já poderia comprar <strong>uma pizza grande com refrigerante</strong> para comemorar!`;
      } else if (val >= 50 && val < 150) {
        msg = `Com <strong>${formattedVal}</strong> economizados, você já poderia comprar <strong>um jantar especial para duas pessoas</strong> ou <strong>um bom livro</strong>!`;
      } else if (val >= 150 && val < 400) {
        msg = `Com <strong>${formattedVal}</strong> economizados, você já poderia comprar <strong>um tênis esportivo novo</strong> ou <strong>uma assinatura de streaming por um ano</strong>!`;
      } else if (val >= 400 && val < 1000) {
        msg = `Com <strong>${formattedVal}</strong> economizados, você já poderia comprar <strong>uma assistente virtual Alexa de última geração</strong> ou <strong>um fim de semana em uma pousada aconchegante</strong>!`;
      } else {
        msg = `Com <strong>${formattedVal}</strong> economizados, você já poderia comprar <strong>um smartphone intermediário</strong> ou <strong>fazer uma viagem de avião nacional</strong>!`;
      }
      compTextEl.innerHTML = msg;
    }

    // Render timeline
    if (historyContainer) {
      historyContainer.innerHTML = '';
      userState.savingsHistory.forEach(item => {
        const itemAmount = item.quantity * costPerCig;
        const row = document.createElement('div');
        row.className = 'card';
        row.style.padding = '12px 14px';
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.borderRadius = '12px';
        row.style.marginBottom = '0';
        row.style.backgroundColor = 'var(--card-bg)';
        row.style.border = '1px solid var(--border-color)';
        
        row.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <span style="font-size: 14px; font-weight: 600; color: var(--text-primary);">${item.title}</span>
            <span class="caption" style="color: var(--text-muted);">${item.date}, ${item.time}</span>
          </div>
          <span style="font-size: 15px; font-weight: 700; color: var(--primary-dark);">+R$ ${itemAmount.toFixed(2).replace('.', ',')}</span>
        `;
        historyContainer.appendChild(row);
      });
    }
  }

  // Add savings log
  function addSavings(qty, title) {
    userState.cigarettesAvoided += qty;
    
    // Get formatted time
    const now = new Date();
    const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    userState.savingsHistory.unshift({
      id: Date.now(),
      title: title,
      date: 'Hoje',
      time: timeStr,
      quantity: qty
    });
    
    updateSavingsDisplay();
  }

  // Update Home screen widgets
  function updateHomeScreen() {
    const metaCigs = document.getElementById('home-meta-cigs');
    const metaReg = document.getElementById('home-meta-registered');
    const metaPct = document.getElementById('home-meta-pct');
    const progressCircle = document.getElementById('home-progress-circle');

    if (metaCigs) metaCigs.innerText = userState.todayMeta;
    if (metaReg) metaReg.innerText = userState.todayLogged;
    
    const pct = Math.min(100, Math.round((userState.todayLogged / userState.todayMeta) * 100));
    if (metaPct) metaPct.innerText = `${pct}%`;

    if (progressCircle) {
      // Calculate circle circumference for r=16 (approx 100.53)
      const circumference = 2 * Math.PI * 16;
      const offset = circumference - (pct / 100) * circumference;
      progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
      progressCircle.style.strokeDashoffset = offset;
    }
  }

  // SOS intelligent intervention decision
  function selectIntelligentIntervention() {
    const context = userState.sosContext;
    const urge = userState.sosUrge;
    const time = userState.sosTime;

    let choice = 'Respiração 4-6';

    if (urge >= 8) {
      choice = 'Surfando a Onda';
    } else if (context === 'Casa' && time.includes('30s')) {
      choice = 'Respiração Quadrada';
    } else if (context === 'Trabalho' && time.includes('1 min')) {
      choice = 'Respiração Quadrada';
    } else if (context === 'Rua' && time.includes('3 min')) {
      choice = 'Ancoragem 5-4-3-2-1';
    } else if (context === 'Transporte' && time.includes('5 min')) {
      choice = 'Ancoragem 5-4-3-2-1';
    } else if (time.includes('30s')) {
      choice = 'Respiração Quadrada';
    } else if (time.includes('1 min')) {
      choice = 'Respiração Quadrada';
    } else if (time.includes('3 min')) {
      choice = 'Ancoragem 5-4-3-2-1';
    } else {
      choice = 'Respiração Quadrada';
    }

    userState.selectedIntervention = choice;
  }

  // Interactive SOS Intervenção (Screen 13)
  let breathInterval = null;
  function initInterventionScreen() {
    const titleEl = document.getElementById('intervention-execution-title');
    const containerEl = document.getElementById('intervention-interactive-container');
    
    if (breathInterval) {
      clearInterval(breathInterval);
      breathInterval = null;
    }

    titleEl.innerText = userState.selectedIntervention;
    containerEl.innerHTML = '';

    if (userState.selectedIntervention.includes('Respiração') || userState.selectedIntervention.includes('Breathing')) {
      // Breathing UI
      containerEl.innerHTML = `
        <div class="breathing-animation-container">
          <div class="breathing-circle-outer" id="breathing-circle-outer">
            <div class="breathing-circle-middle" id="breathing-circle-middle">
              <div class="breathing-circle-inner">
                <span class="breathing-circle-label" id="breathing-label">Inspire<br>4s</span>
              </div>
            </div>
          </div>
        </div>
        <p class="caption text-center" style="text-align: center;">Siga o movimento para regular os batimentos cardíacos.</p>
      `;

      const outer = document.getElementById('breathing-circle-outer');
      const middle = document.getElementById('breathing-circle-middle');
      const label = document.getElementById('breathing-label');
      let phase = 0;

      const runBreathingCycle = () => {
        if (phase === 0) {
          outer.style.transform = 'scale(1.22)';
          middle.style.transform = 'scale(1.15)';
          label.innerHTML = 'Inspire<br>4s';
          phase = 1;
        } else if (phase === 1) {
          label.innerHTML = 'Segure<br>4s';
          phase = 2;
        } else {
          outer.style.transform = 'scale(1)';
          middle.style.transform = 'scale(1)';
          label.innerHTML = 'Expire<br>6s';
          phase = 0;
        }
      };

      setTimeout(runBreathingCycle, 100);
      breathInterval = setInterval(runBreathingCycle, 3500);

    } else if (userState.selectedIntervention.includes('Grounding') || userState.selectedIntervention.includes('Ancoragem') || userState.selectedIntervention.includes('5-4-3-2-1')) {
      // Grounding UI
      userState.groundingCheckedCount = 0;
      containerEl.innerHTML = `
        <p class="caption mb-16" style="text-align: center; font-weight:600;">Toque em cada estímulo para ancorar a mente.</p>
        <div class="grounding-box">
          <div class="grounding-item" data-idx="1">Objeto Azul 1</div>
          <div class="grounding-item" data-idx="2">Objeto Azul 2</div>
          <div class="grounding-item" data-idx="3">Objeto Azul 3</div>
          <div class="grounding-item" data-idx="4">Algum som distante</div>
        </div>
      `;

      const items = containerEl.querySelectorAll('.grounding-item');
      items.forEach(item => {
        item.addEventListener('click', () => {
          if (!item.classList.contains('checked')) {
            item.classList.add('checked');
            userState.groundingCheckedCount++;
            if (userState.groundingCheckedCount === 4) {
              setTimeout(() => {
                showToast('Ancoragem completa! Parabéns!');
                userState.historyEvents.unshift({
                  id: Date.now(),
                  type: 'sucesso',
                  title: `SOS: ${userState.selectedIntervention}`,
                  time: 'Agora mesmo',
                  desc: 'Ancoragem 5-4-3-2-1 concluída com sucesso.',
                  detail: `Ancoragem física executada no contexto de ${userState.sosContext}.`
                });
                renderHistoryTimeline();
                showScreen(10);
              }, 800);
            }
          }
        });
      });

    } else {
      // Urge Surfing guide
      containerEl.innerHTML = `
        <div class="card" style="padding: 20px; text-align: center; border-radius: 20px;">
          <h3 style="color: var(--accent-orange); margin-bottom: 8px;">Surfando a Onda</h3>
          <p class="caption mb-16" style="margin-top: 8px;">A vontade de fumar atinge o pico em 3 minutos e depois passa. Não lute contra ela, respire e observe-a recuar.</p>
          <div id="urge-surfing-timer" style="font-size:36px; font-weight:600; color:var(--text-primary); margin: 16px 0;">30</div>
          <span class="caption">Respire fundo. A onda vai passar.</span>
        </div>
      `;

      const timerEl = document.getElementById('urge-surfing-timer');
      let count = 30;
      breathInterval = setInterval(() => {
        count--;
        if (timerEl) timerEl.innerText = count;
        if (count <= 0) {
          clearInterval(breathInterval);
          showToast('Você superou o impulso!');
          userState.historyEvents.unshift({
            id: Date.now(),
            type: 'sucesso',
            title: `SOS: Surfando a Onda`,
            time: 'Agora mesmo',
            desc: 'Observação atenta do impulso.',
            detail: `A onda de vontade com intensidade ${userState.sosUrge} passou.`
          });
          renderHistoryTimeline();
          showScreen(10);
        }
      }, 1000);
    }
  }

  // Minigame 1: Memory Quick Game
  function startMemoryGame() {
    const container = document.getElementById('game-memory-board');
    if (!container) return;
    container.innerHTML = '';
    const allIcons = ['⭐', '☀️', '☘️', '🌸', '🍎', '🐱', '🐶', '🚗', '✈️', '🎈', '🍕', '⚽'];
    const selected = allIcons.sort(() => Math.random() - 0.5).slice(0, 6);
    const icons = [...selected, ...selected];
    icons.sort(() => Math.random() - 0.5);

    let activeTiles = [];
    let matchCount = 0;

    icons.forEach((icon, idx) => {
      const tile = document.createElement('div');
      tile.className = 'memory-tile';
      tile.dataset.icon = icon;
      tile.dataset.idx = idx;
      tile.innerText = '?';

      tile.addEventListener('click', () => {
        if (tile.classList.contains('flipped') || tile.classList.contains('matched') || activeTiles.length >= 2) return;

        tile.classList.add('flipped');
        tile.innerText = icon;
        activeTiles.push(tile);

        if (activeTiles.length === 2) {
          const [t1, t2] = activeTiles;
          if (t1.dataset.icon === t2.dataset.icon) {
            t1.classList.add('matched');
            t2.classList.add('matched');
            activeTiles = [];
            matchCount++;
            if (matchCount === 6) {
              showToast('Exercício cognitivo concluído!');
              userState.historyEvents.unshift({
                id: Date.now(),
                type: 'sucesso',
                title: '🎮 Memória Rápida',
                time: 'Agora mesmo',
                desc: 'Minijogo cognitivo concluído.',
                detail: 'O desvio ativo focou a atenção no pareamento de elementos, inibindo o impulso de fumar.'
              });
              renderHistoryTimeline();
              setTimeout(() => quitInlineGame(), 1200);
            }
          } else {
            setTimeout(() => {
              t1.classList.remove('flipped');
              t2.classList.remove('flipped');
              t1.innerText = '?';
              t2.innerText = '?';
              activeTiles = [];
            }, 800);
          }
        }
      });

      container.appendChild(tile);
    });
  }

  // Minigame 2: Numerical Sequence Game
  function startSequenceGame() {
    const container = document.getElementById('game-sequence-board');
    if (!container) return;
    container.innerHTML = '';
    const numbers = [1, 2, 3, 4, 5, 6];
    numbers.sort(() => Math.random() - 0.5);

    let currentTarget = 1;
    const targetDisplay = document.getElementById('game-sequence-target');
    if (targetDisplay) targetDisplay.innerText = currentTarget;

    numbers.forEach(num => {
      const btn = document.createElement('button');
      btn.className = 'sequence-btn';
      btn.innerText = num;

      btn.addEventListener('click', () => {
        if (num === currentTarget) {
          btn.style.opacity = '0.3';
          btn.disabled = true;
          currentTarget++;
          if (currentTarget > 6) {
            showToast('Exercício de foco concluído!');
            userState.historyEvents.unshift({
              id: Date.now(),
              type: 'sucesso',
              title: '🎮 Sequência Numérica',
              time: 'Agora mesmo',
              desc: 'Desvio cognitivo bem-sucedido.',
              detail: 'Ordenação lógica rápida estabilizou o foco atencional.'
            });
            renderHistoryTimeline();
            setTimeout(() => quitInlineGame(), 1000);
          } else {
            if (targetDisplay) targetDisplay.innerText = currentTarget;
          }
        } else {
          btn.style.borderColor = 'var(--accent-red)';
          setTimeout(() => {
            btn.style.borderColor = 'var(--border-color)';
          }, 300);
        }
      });

      container.appendChild(btn);
    });
  }

  // Minigame 3: Reflex game (Tap Game - Infinite)
  function startReflexGame() {
    const board = document.getElementById('game-reflex-board');
    if (!board) return;
    board.innerHTML = '';
    
    let count = 0;
    
    const scoreDisplay = document.createElement('div');
    scoreDisplay.style.position = 'absolute';
    scoreDisplay.style.top = '10px';
    scoreDisplay.style.right = '15px';
    scoreDisplay.style.fontWeight = '600';
    scoreDisplay.style.fontSize = '14px';
    scoreDisplay.style.color = 'var(--text-secondary)';
    scoreDisplay.innerText = 'Toques: 0';
    board.appendChild(scoreDisplay);

    const spawnTarget = () => {
      if (currentScreen !== 15) return;
      
      const oldTargets = board.querySelectorAll('.reflex-target');
      oldTargets.forEach(t => t.remove());

      const target = document.createElement('div');
      target.className = 'reflex-target';
      
      const x = Math.random() * (board.clientWidth - 60);
      const y = Math.random() * (board.clientHeight - 60);
      target.style.left = `${Math.max(10, x)}px`;
      target.style.top = `${Math.max(30, y)}px`;
      target.innerText = 'TAP';

      target.addEventListener('click', () => {
        count++;
        scoreDisplay.innerText = `Toques: ${count}`;
        spawnTarget();
      });

      board.appendChild(target);
    };

    spawnTarget();
  }

  // Minigame 4: Basic Math Game (Infinite)
  function startMathGame() {
    const container = document.getElementById('game-math-board');
    if (!container) return;
    container.innerHTML = '';

    let score = 0;
    
    const layout = document.createElement('div');
    layout.style.display = 'flex';
    layout.style.flexDirection = 'column';
    layout.style.alignItems = 'center';
    layout.style.width = '100%';
    layout.style.gap = '20px';
    layout.style.padding = '10px';

    const scoreDisplay = document.createElement('div');
    scoreDisplay.style.fontWeight = '600';
    scoreDisplay.style.fontSize = '16px';
    scoreDisplay.innerText = `Pontos: ${score}`;
    layout.appendChild(scoreDisplay);

    const questionDisplay = document.createElement('div');
    questionDisplay.style.fontSize = '28px';
    questionDisplay.style.fontWeight = '600';
    questionDisplay.style.color = 'var(--text-primary)';
    questionDisplay.innerText = '';
    layout.appendChild(questionDisplay);

    const optionsContainer = document.createElement('div');
    optionsContainer.style.display = 'flex';
    optionsContainer.style.flexDirection = 'column';
    optionsContainer.style.gap = '10px';
    optionsContainer.style.width = '100%';
    layout.appendChild(optionsContainer);

    container.appendChild(layout);

    const generateQuestion = () => {
      const ops = ['+', '-', '*'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let num1, num2, answer;

      if (op === '+') {
        num1 = Math.floor(Math.random() * 20) + 1;
        num2 = Math.floor(Math.random() * 20) + 1;
        answer = num1 + num2;
      } else if (op === '-') {
        num1 = Math.floor(Math.random() * 20) + 10;
        num2 = Math.floor(Math.random() * num1);
        answer = num1 - num2;
      } else {
        num1 = Math.floor(Math.random() * 9) + 2;
        num2 = Math.floor(Math.random() * 9) + 2;
        answer = num1 * num2;
      }

      questionDisplay.innerText = `${num1} ${op === '*' ? 'x' : op} ${num2} = ?`;

      const options = [answer];
      while (options.length < 3) {
        const offset = Math.floor(Math.random() * 10) - 5;
        const fake = answer + offset;
        if (fake !== answer && fake >= 0 && !options.includes(fake)) {
          options.push(fake);
        }
      }
      options.sort(() => Math.random() - 0.5);

      optionsContainer.innerHTML = '';
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary';
        btn.style.height = '50px';
        btn.style.fontSize = '18px';
        btn.innerText = opt;

        btn.addEventListener('click', () => {
          if (opt === answer) {
            score++;
            scoreDisplay.innerText = `Pontos: ${score}`;
            btn.style.backgroundColor = 'var(--primary)';
            btn.style.color = '#fff';
            btn.style.borderColor = 'var(--primary)';
            setTimeout(() => {
              generateQuestion();
            }, 500);
          } else {
            btn.style.backgroundColor = 'var(--coral)';
            btn.style.color = '#fff';
            btn.style.borderColor = 'var(--coral)';
            setTimeout(() => {
              btn.style.backgroundColor = '#fff';
              btn.style.color = 'var(--text-primary)';
              btn.style.borderColor = 'var(--border-color)';
            }, 500);
          }
        });

        optionsContainer.appendChild(btn);
      });
    };

    generateQuestion();
  }

  // Game Play selectors
  function playInlineGame(gameType) {
    userState.isGameActive = true;
    const menuEl = document.getElementById('minijogos-menu-list');
    const panelEl = document.getElementById('game-execution-panel');
    const instructionsEl = document.getElementById('game-instructions');
    const boardEl = document.getElementById('game-board-container');

    if (!menuEl || !panelEl || !boardEl) return;

    menuEl.style.display = 'none';
    panelEl.style.display = 'flex';
    boardEl.innerHTML = '';

    if (gameType === 'memory') {
      instructionsEl.innerText = 'Combine os pares para quebrar o ciclo automático do cérebro.';
      boardEl.innerHTML = '<div id="game-memory-board" class="memory-grid"></div>';
      startMemoryGame();
    } else if (gameType === 'sequence') {
      instructionsEl.innerText = 'Clique nos números em ordem crescente (1 a 6).';
      boardEl.innerHTML = `
        <div class="sequence-layout">
          <div class="sequence-target-num">Próximo número:</div>
          <div class="sequence-target-display" id="game-sequence-target">1</div>
          <div class="sequence-grid" id="game-sequence-board"></div>
        </div>
      `;
      startSequenceGame();
    } else if (gameType === 'reflex') {
      instructionsEl.innerText = 'Toque nos alvos rápidos conforme aparecem.';
      boardEl.innerHTML = '<div id="game-reflex-board" class="reflex-board"></div>';
      startReflexGame();
    } else if (gameType === 'math') {
      instructionsEl.innerText = 'Resolva os cálculos para treinar o foco.';
      boardEl.innerHTML = '<div id="game-math-board" style="width: 100%;"></div>';
      startMathGame();
    }
  }

  function quitInlineGame() {
    userState.isGameActive = false;
    const menuEl = document.getElementById('minijogos-menu-list');
    const panelEl = document.getElementById('game-execution-panel');
    if (menuEl && panelEl) {
      menuEl.style.display = 'flex';
      panelEl.style.display = 'none';
    }
  }

  // Generate high fidelity Calendar view
  function generateCalendar() {
    const grid = document.getElementById('calendar-month-grid');
    if (!grid) return;
    grid.innerHTML = '';
    
    // Previous month (April) grayed items (28, 29, 30) - Wednesday start means April ended on Tuesday.
    // April has 30 days. April 30 was a Tuesday, so Monday was 29, Sunday was 28.
    // S T Q Q S S D calendar row: Sunday (D) is the 7th column.
    // If Mayo starts on Wednesday, the empty positions in S(Mon) and T(Tue) are filled by April 29 and April 30.
    const prevMonthDays = [29, 30];
    prevMonthDays.forEach(day => {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-grid-day';
      dayEl.style.opacity = '0.3';
      dayEl.innerText = day;
      grid.appendChild(dayEl);
    });

    const successDays = userState.successDaysList;
    const relapseDays = userState.relapseDaysList;
    const warningDays = userState.warningDaysList;

    for (let day = 1; day <= 31; day++) {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-grid-day';
      
      const circle = document.createElement('div');
      circle.className = 'calendar-grid-circle';
      circle.innerText = day;

      if (successDays.includes(day)) {
        circle.classList.add('success');
        circle.innerText = '✓';
      } else if (relapseDays.includes(day)) {
        circle.classList.add('relapse');
        circle.innerText = day;
      } else if (warningDays.includes(day)) {
        circle.classList.add('warning');
        circle.innerText = day;
      }
      
      dayEl.appendChild(circle);
      grid.appendChild(dayEl);
    }

    // Add next month (June) placeholder (1) to fill the grid
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-grid-day';
    dayEl.style.opacity = '0.3';
    dayEl.innerText = 1;
    grid.appendChild(dayEl);
  }

  // -------------------------------------------------------------
  // Router Event Listeners
  // -------------------------------------------------------------
  
  // Sidebar menu binding
  sidebarItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      showScreen(parseInt(item.dataset.screen));
    });
  });

  // Bottom Nav items binding
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const screenNum = tabMapping[item.id];
      if (screenNum) showScreen(screenNum);
    });
  });

  window.goToScreen = function(screenNum) {
    showScreen(screenNum);
  };

  window.handleMinijogosBack = function() {
    if (userState.isGameActive) {
      quitInlineGame();
    } else {
      showScreen(14);
    }
  };

  window.handleJourneyBack = function() {
    const completed = parseInt(localStorage.getItem('habbi-onboarding-completed')) || 0;
    if (completed === 1) {
      showScreen(21);
    } else {
      showScreen(5);
    }
  };

  window.toggleAvatarSelector = function() {
    const panel = document.getElementById('avatar-selector-panel');
    if (panel) {
      if (panel.style.display === 'none' || panel.style.display === '') {
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        panel.style.display = 'none';
      }
    }
  };

  // Onboarding Routing
  document.getElementById('btn-welcome-signup').addEventListener('click', () => showScreen(24));
  document.getElementById('btn-welcome-login').addEventListener('click', () => showScreen(23));
  document.getElementById('btn-onboarding-1-next').addEventListener('click', () => showScreen(4));
  document.getElementById('btn-onboarding-2-next').addEventListener('click', () => showScreen(5));
  document.getElementById('btn-onboarding-3-next').addEventListener('click', () => showScreen(6));

  // Login / Register Screen submit bindings
  const loginSubmit = document.getElementById('btn-login-submit');
  if (loginSubmit) {
    loginSubmit.addEventListener('click', () => {
      const emailVal = document.getElementById('login-email').value;
      if (emailVal) {
        const parts = emailVal.split('@')[0];
        const rawName = parts.charAt(0).toUpperCase() + parts.slice(1);
        userState.name = rawName;
        userState.email = emailVal;
        const homeNameEl = document.querySelector('.home-header h2');
        if (homeNameEl) homeNameEl.innerText = rawName + '!';
        const profileNameEl = document.querySelector('.profile-header-box h3');
        if (profileNameEl) profileNameEl.innerText = rawName;
      }
      showScreen(10); // Go directly to main app (Home)
    });
  }

  const registerSubmit = document.getElementById('btn-register-submit');
  if (registerSubmit) {
    registerSubmit.addEventListener('click', () => {
      const nameVal = document.getElementById('register-name').value;
      const emailVal = document.getElementById('register-email').value;
      if (nameVal) {
        userState.name = nameVal;
        userState.email = emailVal;
        const homeNameEl = document.querySelector('.home-header h2');
        if (homeNameEl) homeNameEl.innerText = nameVal + '!';
        const profileNameEl = document.querySelector('.profile-header-box h3');
        if (profileNameEl) profileNameEl.innerText = nameVal;
      }
      showScreen(3); // Go to 3 onboarding screens
    });
  }

  // Setup Routing
  document.getElementById('btn-journey-submit').addEventListener('click', () => showScreen(7));
  document.getElementById('btn-config-1-submit').addEventListener('click', () => {
    const packPriceInput = document.getElementById('cigarettes-pack-price');
    if (packPriceInput) {
      const price = parseFloat(packPriceInput.value);
      if (!isNaN(price) && price > 0) {
        userState.packPrice = price;
        updateSavingsDisplay();
      }
    }
    showScreen(8);
  });
  document.getElementById('btn-motivations-submit').addEventListener('click', () => showScreen(9));
  document.getElementById('btn-triggers-submit').addEventListener('click', () => {
    localStorage.setItem('habbi-onboarding-completed', '1');
    showScreen(10);
  });

  const saveAccountBtn = document.getElementById('btn-save-account-changes');
  if (saveAccountBtn) {
    saveAccountBtn.addEventListener('click', () => {
      const nameVal = document.getElementById('edit-account-name').value.trim();
      const emailVal = document.getElementById('edit-account-email').value.trim();
      const metaVal = parseInt(document.getElementById('edit-account-meta').value);
      const packPriceVal = parseFloat(document.getElementById('edit-account-pack-price').value);
      
      if (!nameVal) {
        showToast('O nome não pode estar vazio.');
        return;
      }
      if (isNaN(metaVal) || metaVal < 1) {
        showToast('A meta diária deve ser pelo menos 1.');
        return;
      }
      if (isNaN(packPriceVal) || packPriceVal <= 0) {
        showToast('O preço do maço deve ser maior que zero.');
        return;
      }

      userState.name = nameVal;
      userState.email = emailVal;
      userState.todayMeta = metaVal;
      userState.packPrice = packPriceVal;
      
      const homeNameEl = document.querySelector('.home-header h2');
      if (homeNameEl) homeNameEl.innerText = nameVal + '!';
      const profileNameEl = document.querySelector('.profile-header-box h3');
      if (profileNameEl) profileNameEl.innerText = nameVal;
      
      updateHomeScreen();
      updateSavingsDisplay();
      
      showToast('Alterações salvas com sucesso!');
      showScreen(22);
    });
  }

  // Screen 7 UI listeners (tactile value slider)
  const rangeInput = document.getElementById('cigarettes-slider');
  const cigarettesValBox = document.getElementById('cigarettes-per-day-val');
  if (rangeInput && cigarettesValBox) {
    rangeInput.addEventListener('input', (e) => {
      const val = e.target.value;
      cigarettesValBox.innerText = val;
      userState.todayMeta = parseInt(val) - 1; 
    });
  }

  const setupYearsChips = document.querySelectorAll('#years-smoking-chips .chip');
  setupYearsChips.forEach(chip => {
    chip.addEventListener('click', () => {
      setupYearsChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });

  // Screen 8 & 9 Multi-select Chips toggle
  const motivationsChips = document.querySelectorAll('#motivations-chips-grid .chip');
  motivationsChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const triggersChips = document.querySelectorAll('#triggers-chips-grid .chip');
  triggersChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  // Home Screen bindings
  document.getElementById('btn-home-sos').addEventListener('click', () => showScreen(12));

  // SOS Wizard Chips and Selectors
  const sosContextChips = document.querySelectorAll('#sos-context-chips .chip');
  sosContextChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sosContextChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      userState.sosContext = chip.dataset.val;
    });
  });

  const sosIntensityChips = document.querySelectorAll('#sos-intensity-btns .intensity-dot');
  sosIntensityChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sosIntensityChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      userState.sosUrge = parseInt(chip.dataset.val);
    });
  });

  const sosTimeChips = document.querySelectorAll('#sos-time-chips .chip');
  sosTimeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sosTimeChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      userState.sosTime = chip.dataset.val;
    });
  });

  document.getElementById('btn-sos-submit').addEventListener('click', () => {
    selectIntelligentIntervention();
    showScreen(13);
  });

  // SOS Execution Conclude / Pausar
  document.getElementById('btn-intervention-finish').addEventListener('click', () => {
    userState.historyEvents.unshift({
      id: Date.now(),
      type: 'sucesso',
      title: `SOS: ${userState.selectedIntervention}`,
      time: 'Agora mesmo',
      desc: 'Micro-intervenção concluída com sucesso.',
      detail: `O exercício de desvio auxiliou a retardar o desejo automático no contexto de ${userState.sosContext}.`
    });
    renderHistoryTimeline();
    showToast('Presença restaurada! Parabéns!');
    showScreen(10);
  });

  // Express Mood Log/Quick Log (Screen 11 buttons)
  document.getElementById('btn-quick-no-smoke').addEventListener('click', () => {
    userState.daysClean++;
    addSavings(1, 'Cigarro evitado');
    userState.historyEvents.unshift({
      id: Date.now(),
      type: 'sucesso',
      title: '✅ Não fumei',
      time: 'Agora mesmo',
      desc: 'Registrado via tela de ação rápida.',
      detail: 'Você superou os gatilhos e escolheu manter seu compromisso livre do cigarro.'
    });
    renderHistoryTimeline();
    updateHomeScreen();
    showToast('Presença registrada: Não fumei');
    showScreen(10);
  });

  document.getElementById('btn-quick-urge').addEventListener('click', () => {
    userState.historyEvents.unshift({
      id: Date.now(),
      type: 'sucesso',
      title: '⚠️ Tive vontade',
      time: 'Agora mesmo',
      desc: 'Fissura mapeada e neutralizada.',
      detail: 'Mapear os momentos de fissura é o primeiro passo para quebrar os laços do hábito.'
    });
    renderHistoryTimeline();
    showToast('Desejo registrado. Continue respirando fundo.');
    showScreen(10);
  });

  document.getElementById('btn-quick-smoke').addEventListener('click', () => {
    userState.todayLogged++;
    updateHomeScreen();
    
    const logged = userState.todayLogged;
    const meta = userState.todayMeta;
    
    if (logged > meta) {
      // Exceeded meta limit
      const todayDayNum = 24; // Simulated today's date in May
      if (userState.successDaysList.includes(todayDayNum)) {
        userState.successDaysList = userState.successDaysList.filter(d => d !== todayDayNum);
      }
      if (!userState.warningDaysList.includes(todayDayNum)) {
        userState.warningDaysList.push(todayDayNum);
      }
      
      generateCalendar();
      
      userState.historyEvents.unshift({
        id: Date.now(),
        type: 'aviso', // Warning/yellow icon instead of 'sucesso' (green)
        title: '⚠️ Limite Excedido',
        time: 'Agora mesmo',
        desc: `Registrado cigarro nº ${logged}. Meta excedida.`,
        detail: `Você fumou ${logged} cigarros. Sua meta diária era de ${meta}.`
      });
      renderHistoryTimeline();
      
      // Open modal only if not shown yet today
      if (!userState.metaExceededModalShown) {
        userState.metaExceededModalShown = true;
        const modal = document.getElementById('meta-exceeded-modal');
        document.getElementById('modal-logged-cigs').innerText = logged;
        document.getElementById('modal-meta-cigs').innerText = meta;
        document.getElementById('modal-keep-val').innerText = meta;
        document.getElementById('modal-reduce-val').innerText = Math.max(1, meta - 1);
        
        if (modal) modal.style.display = 'flex';
      } else {
        showToast('Registrado. Foco no próximo passo.');
        showScreen(10);
      }
      
    } else {
      userState.historyEvents.unshift({
        id: Date.now(),
        type: 'recaída',
        title: '🚬 Fumei',
        time: 'Agora mesmo',
        desc: 'Registrado com espaço para aprendizado.',
        detail: `Fissura registrada dentro do limite diário. Meta: ${meta}, Registrado: ${logged}.`
      });
      renderHistoryTimeline();
      showToast('Registrado. Foco no próximo passo.');
      showScreen(10);
    }
  });

  // Minigames Inline selectors
  document.getElementById('btn-game-memory').addEventListener('click', () => playInlineGame('memory'));
  document.getElementById('btn-game-sequence').addEventListener('click', () => playInlineGame('sequence'));
  document.getElementById('btn-game-math').addEventListener('click', () => playInlineGame('math'));
  document.getElementById('btn-game-reflex').addEventListener('click', () => playInlineGame('reflex'));
  document.getElementById('btn-quit-game').addEventListener('click', () => quitInlineGame());

  // History timeline rendering
  function renderHistoryTimeline() {
    const container = document.getElementById('history-timeline-container');
    if (!container) return;
    container.innerHTML = '';

    userState.historyEvents.forEach(evt => {
      const isSuccess = evt.type === 'sucesso';
      const isRelapse = evt.type === 'recaída';
      
      let markerClass = 'urge';
      let markerText = '⚠️';
      if (isSuccess) {
        markerClass = 'success';
        markerText = '✓';
      } else if (isRelapse) {
        markerClass = 'relapse';
        markerText = '🚬';
      }

      const itemHtml = `
        <div class="history-item">
          <div class="history-circle ${markerClass}">
            ${markerText}
          </div>
          <div class="history-content">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 4px;">
              <span style="font-weight:600; font-size:14px; color:var(--text-primary);">${evt.title}</span>
              <span class="caption" style="color:var(--text-muted); font-size:11px;">${evt.time}</span>
            </div>
            <p class="caption" style="margin-bottom:0; font-size:12px;">${evt.desc}</p>
          </div>
        </div>
      `;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = itemHtml;
      container.appendChild(wrapper.firstElementChild);
    });
  }

  // -------------------------------------------------------------
  // Screen 25: Registro de Sentimentos Logic
  // -------------------------------------------------------------
  const moodCards = document.querySelectorAll('.mood-card');
  let selectedMood = '';
  
  moodCards.forEach(card => {
    card.addEventListener('click', () => {
      moodCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedMood = card.dataset.mood;
    });
  });

  const moodInfluenceChips = document.querySelectorAll('#mood-influence-chips .chip');
  moodInfluenceChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const btnMoodSubmit = document.getElementById('btn-mood-submit');
  if (btnMoodSubmit) {
    btnMoodSubmit.addEventListener('click', () => {
      if (!selectedMood) {
        showToast('Por favor, selecione seu humor.');
        return;
      }

      const selectedInfluences = [];
      moodInfluenceChips.forEach(c => {
        if (c.classList.contains('selected')) {
          selectedInfluences.push(c.dataset.val);
        }
      });

      const notes = document.getElementById('mood-notes').value.trim();

      // Save to state
      userState.mood = {
        mood: selectedMood,
        influences: selectedInfluences,
        notes: notes,
        date: new Date().toLocaleDateString('pt-BR')
      };

      // Add event to history
      const influencesText = selectedInfluences.length > 0 ? ` (Influências: ${selectedInfluences.join(', ')})` : '';
      const notesText = notes ? ` - "${notes}"` : '';
      userState.historyEvents.unshift({
        id: Date.now(),
        type: 'sucesso',
        title: `Humor: ${selectedMood}`,
        time: 'Agora mesmo',
        desc: `Sentimento registrado.${influencesText}`,
        detail: `Estado de humor: ${selectedMood}.${influencesText}${notesText}`
      });

      // Update history screen
      renderHistoryTimeline();

      // Reset fields
      moodCards.forEach(c => c.classList.remove('active'));
      selectedMood = '';
      moodInfluenceChips.forEach(c => c.classList.remove('selected'));
      document.getElementById('mood-notes').value = '';

      showToast('Sentimento registrado com sucesso!');
      showScreen(10); // Go back to Home
    });
  }

  // -------------------------------------------------------------
  // Goal Exceeded Modal Logic
  // -------------------------------------------------------------
  const modalKeepBtn = document.getElementById('btn-keep-meta');
  const modalReduceBtn = document.getElementById('btn-reduce-meta');
  const modalExceededOverlay = document.getElementById('meta-exceeded-modal');

  if (modalKeepBtn && modalReduceBtn) {
    modalKeepBtn.addEventListener('click', () => {
      const val = parseInt(document.getElementById('modal-keep-val').innerText);
      userState.todayMeta = val;
      
      updateHomeScreen();
      
      if (modalExceededOverlay) modalExceededOverlay.style.display = 'none';
      showToast(`Meta de amanhã mantida em ${val} cigarros.`);
      showScreen(10);
    });

    modalReduceBtn.addEventListener('click', () => {
      const val = parseInt(document.getElementById('modal-reduce-val').innerText);
      userState.todayMeta = val;
      
      updateHomeScreen();
      
      if (modalExceededOverlay) modalExceededOverlay.style.display = 'none';
      showToast(`Meta de amanhã reduzida para ${val} cigarros.`);
      showScreen(10);
    });
  }

  // -------------------------------------------------------------
  // Screen 26: Dedicated Avatar Selector Screen Logic
  // -------------------------------------------------------------
  const avatarOptionCards = document.querySelectorAll('.avatar-option-card');
  const profileAvatarImg = document.getElementById('profile-avatar-img');

  if (avatarOptionCards && profileAvatarImg) {
    avatarOptionCards.forEach(card => {
      card.addEventListener('click', () => {
        avatarOptionCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        const color = card.dataset.color;
        
        // Update avatar image source
        profileAvatarImg.src = `assets/avatar_${color}.png`;
        
        showToast(`Avatar alterado para gatinho ${color}!`);
        
        // Wait 300ms for visual feedback, then redirect back to profile screen
        setTimeout(() => {
          showScreen(21);
        }, 300);
      });
    });
  }

  // Theme Switching Logic
  const themeToggleBtn = document.getElementById('settings-theme');
  const themeStatusLabel = document.getElementById('theme-status-label');
  const deviceScreen = document.querySelector('.device-screen');

  function setTheme(theme) {
    if (theme === 'dark') {
      if (deviceScreen) deviceScreen.classList.add('dark-theme');
      if (themeStatusLabel) themeStatusLabel.innerText = 'Escuro';
      localStorage.setItem('habbi-theme', 'dark');
    } else {
      if (deviceScreen) deviceScreen.classList.remove('dark-theme');
      if (themeStatusLabel) themeStatusLabel.innerText = 'Claro';
      localStorage.setItem('habbi-theme', 'light');
    }
  }

  // Load saved theme
  const savedTheme = localStorage.getItem('habbi-theme') || 'light';
  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (deviceScreen) {
        const isDark = deviceScreen.classList.contains('dark-theme');
        setTheme(isDark ? 'light' : 'dark');
        showToast(`Tema alterado para ${!isDark ? 'Escuro' : 'Claro'}`);
      }
    });
  }

  // Logout Logic
  const logoutBtn = document.getElementById('settings-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      // Clear localStorage
      localStorage.removeItem('habbi-current-screen');
      localStorage.removeItem('habbi-theme');
      
      // Reset user state to defaults
      userState.motivations = [];
      userState.patterns = [];
      userState.mood = null;
      userState.sosUrge = 7;
      userState.sosContext = 'Casa';
      userState.sosTime = '3 min';
      userState.selectedIntervention = 'Respiração 4-6';
      userState.groundingCheckedCount = 0;
      userState.daysClean = 15;
      userState.todayMeta = 11;
      userState.todayLogged = 8;
      userState.metaExceededModalShown = false;
      userState.isGameActive = false;
      userState.name = 'Alice';
      userState.packPrice = 10.00;
      userState.cigarettesAvoided = 112;
      userState.savingsHistory = [
        { id: 1, title: 'Dia limpo (Meta cumprida)', date: 'Ontem', time: '21:00', quantity: 12 },
        { id: 2, title: 'Cigarro evitado', date: '21 Jun', time: '14:30', quantity: 1 },
        { id: 3, title: 'Dia limpo (Meta cumprida)', date: '20 Jun', time: '21:00', quantity: 12 }
      ];
      
      // Reset text inputs/names
      const homeNameEl = document.querySelector('.home-header h2');
      if (homeNameEl) homeNameEl.innerText = 'Alice!';
      const profileNameEl = document.querySelector('.profile-header-box h3');
      if (profileNameEl) profileNameEl.innerText = 'Alice';
      const profileAvatarImg = document.getElementById('profile-avatar-img');
      if (profileAvatarImg) profileAvatarImg.src = 'assets/avatar_verde.png';
      
      // Reset theme
      setTheme('light');
      
      updateSavingsDisplay();
      showToast('Sessão encerrada. Dados restaurados.');
      showScreen(2); // Go to welcome screen
    });
  }

  // Initial runs
  renderHistoryTimeline();
  updateSavingsDisplay();
  let hashScreen = parseInt(location.hash.replace('#', ''));
  let savedScreen = hashScreen || parseInt(localStorage.getItem('habbi-current-screen')) || 1;
  if (!hashScreen && (savedScreen === 2 || savedScreen === 23 || savedScreen === 24)) {
    savedScreen = 1;
  }
  showScreen(savedScreen);
});
