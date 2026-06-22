// --- SYSTEM INITIALISATION & NAVIGATION ENGINE ---
document.addEventListener('DOMContentLoaded', () => {
  // Config state
  let currentGuestName = "";
  let currentScreen = "screen-gate";
  let activeAudio = true;
  
  // HTML Element Selectors
  const screens = {
    gate: document.getElementById('screen-gate'),
    welcome: document.getElementById('screen-welcome'),
    avatar: document.getElementById('screen-avatar'),
    q1: document.getElementById('screen-q1'),
    q2: document.getElementById('screen-q2'),
    q3: document.getElementById('screen-q3'),
    scanner: document.getElementById('screen-scanner'),
    dossier: document.getElementById('screen-dossier')
  };


  const btnAcceptMission = document.getElementById('btn-accept-mission');
  const btnStartTrivia = document.getElementById('btn-start-trivia');
  const btnConfirmRsvp = document.getElementById('btn-confirm-rsvp');
  const rsvpSuccessOverlay = document.getElementById('rsvp-success-overlay');

  const guestNameWelcome = document.getElementById('guest-name-welcome');
  const guestNameSuccess = document.getElementById('guest-name-success');
  const bgMusic = document.getElementById('bg-music');
  const btnDownloadTicket = document.getElementById('btn-download-ticket');
  
  if (bgMusic) {
    bgMusic.volume = 0.15; // Defina um volume ambiente confortável
  }

  // --- WEB AUDIO API SYNTHESIZER SYSTEM ---
  let audioCtx = null;
  let bgMusicNode = null;
  let synthInterval = null;

  function initAudio() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }

  // Generate game/sci-fi sound effects using Web Audio API oscillators
  function playSound(type) {
    if (!activeAudio) return;
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    
    if (type === 'hover') {
      // Short high-pitch mechanical click
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'click') {
      // Classic gaming blip
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    else if (type === 'success') {
      // Arpeggiated positive gaming double-beep
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.setValueAtTime(0.08, now + 0.08);
      gain.gain.linearRampToValueAtTime(0, now + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }
    else if (type === 'error') {
      // Low descending mechanical error buzz
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.25);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.25);
      
      // Filter to take off the harsh high-end
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
    else if (type === 'granted') {
      // Epic sci-fi unlock sweep
      const duration = 1.2;
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(150, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + duration);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(300, now);
      osc2.frequency.exponentialRampToValueAtTime(1760, now + duration);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(2000, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    }
  }

  // Control HTML5 background music element
  function startBackgroundMusic() {
    if (bgMusic) {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      bgMusic.play().catch(err => console.log("Áudio bloqueado pelo navegador até interação:", err));
    }
  }

  function stopBackgroundMusic() {
    if (bgMusic) {
      bgMusic.pause();
    }
  }

  // Toca a música automaticamente no primeiro clique do convidado (bypassa o bloqueio de autoplay do navegador)
  document.addEventListener('click', () => {
    startBackgroundMusic();
  }, { once: true });

  // Attach hover sounds to all buttons in DOM dynamically
  document.addEventListener('mouseover', (e) => {
    if (e.target.classList.contains('cyber-btn') || 
        e.target.classList.contains('option-btn') || 
        e.target.classList.contains('audio-control')) {
      playSound('hover');
    }
  });

  // --- NAVIGATION SYSTEM ---
  function showScreen(screenId) {
    // Stop any existing typing loops if moving away from scanner
    if (currentScreen === 'screen-scanner' && screenId !== 'screen-scanner') {
      // Reset logs if needed
    }

    currentScreen = screenId;
    
    // Hide all screens
    Object.keys(screens).forEach(key => {
      screens[key].classList.remove('active');
    });

    // Show requested screen
    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add('active');
    }
  }

  // --- GUEST AUTHENTICATION ENGINE ---
  
  // Clean names for matching (lower case, remove spaces/accents)
  function normalizeName(name) {
    return name.trim()
               .toLowerCase()
               .normalize("NFD")
               .replace(/[\u0300-\u036f]/g, "");
  }

  function checkGuestVerification() {
    loginGuest(CONFIG.convidado);
  }

  function loginGuest(guestName) {
    currentGuestName = guestName;
    
    // Personalize texts across the app
    guestNameWelcome.innerText = guestName;
    guestNameSuccess.innerText = guestName;

    // Direct transition to Screen 1
    showScreen('screen-welcome');
  }



  // --- TRIVIA SYSTEM ---

  // Helper to shuffle arrays
  function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Setup Q1
  function loadQuestion1() {
    const qData = CONFIG.perguntas.find(p => p.id === 1);
    const titleEl = document.getElementById('q1-title');
    const optionsGrid = document.getElementById('q1-options');
    
    titleEl.innerText = qData.titulo;
    optionsGrid.innerHTML = "";

    // Gather and shuffle options
    const allOptions = [qData.correta, ...qData.incorretas];
    const shuffled = shuffleArray(allOptions);

    shuffled.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-marker">${String.fromCharCode(65 + idx)}</span> <span class="opt-text">${opt}</span>`;
      
      btn.addEventListener('click', () => {
        // Disable all buttons in this grid
        const allBtns = optionsGrid.querySelectorAll('.option-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        if (opt === qData.correta) {
          btn.classList.add('correct');
          playSound('success');
          // Auto advance
          setTimeout(() => {
            loadQuestion2();
            showScreen('screen-q2');
          }, 800);
        } else {
          btn.classList.add('incorrect');
          playSound('error');
          // Re-enable after delay
          setTimeout(() => {
            btn.classList.remove('incorrect');
            allBtns.forEach(b => b.style.pointerEvents = 'auto');
          }, 800);
        }
      });

      optionsGrid.appendChild(btn);
    });
  }

  // Setup Q2
  function loadQuestion2() {
    const qData = CONFIG.perguntas.find(p => p.id === 2);
    const titleEl = document.getElementById('q2-title');
    const optionsGrid = document.getElementById('q2-options');
    
    titleEl.innerText = qData.titulo;
    optionsGrid.innerHTML = "";

    const allOptions = [qData.correta, ...qData.incorretas];
    const shuffled = shuffleArray(allOptions);

    shuffled.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-marker">${String.fromCharCode(65 + idx)}</span> <span class="opt-text">${opt}</span>`;
      
      btn.addEventListener('click', () => {
        const allBtns = optionsGrid.querySelectorAll('.option-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        if (opt === qData.correta) {
          btn.classList.add('correct');
          playSound('success');
          setTimeout(() => {
            loadQuestion3();
            showScreen('screen-q3');
          }, 800);
        } else {
          btn.classList.add('incorrect');
          playSound('error');
          setTimeout(() => {
            btn.classList.remove('incorrect');
            allBtns.forEach(b => b.style.pointerEvents = 'auto');
          }, 800);
        }
      });

      optionsGrid.appendChild(btn);
    });
  }

  // Setup Q3
  function loadQuestion3() {
    const qData = CONFIG.perguntas.find(p => p.id === 3);
    const titleEl = document.getElementById('q3-title');
    const optionsGrid = document.getElementById('q3-options');
    
    titleEl.innerText = qData.titulo;
    optionsGrid.innerHTML = "";

    // Any answer is correct for Q3
    qData.opcoes.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-marker">${String.fromCharCode(65 + idx)}</span> <span class="opt-text">${opt}</span>`;
      
      btn.addEventListener('click', () => {
        const allBtns = optionsGrid.querySelectorAll('.option-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        btn.classList.add('correct');
        playSound('success');
        
        setTimeout(() => {
          startVerificationScan();
        }, 800);
      });

      optionsGrid.appendChild(btn);
    });
  }

  // --- SCREEN 6: SCANNING DECRYPTION LOGS ENGINE ---
  function startVerificationScan() {
    // Ativa o visual de tela inteira do Jarvis
    document.body.classList.add('scanning');
    
    // Atualiza o nome do convidado alvo no HUD do Jarvis
    const hudTargetName = document.getElementById('hud-target-name');
    if (hudTargetName) {
      hudTargetName.innerText = currentGuestName.toUpperCase();
    }

    showScreen('screen-scanner');
    
    const logsContainer = document.getElementById('terminal-logs');
    const grantedBox = document.getElementById('granted-box');
    const decryptPercentEl = document.getElementById('hud-decrypt-percent');
    
    logsContainer.innerHTML = "";
    grantedBox.style.display = "none";
    if (decryptPercentEl) {
      decryptPercentEl.innerText = "00%";
    }

    // Porcentagem dinâmica do Jarvis de 0% a 100%
    let percent = 0;
    const percentInterval = setInterval(() => {
      if (percent < 100) {
        percent++;
        if (decryptPercentEl) {
          decryptPercentEl.innerText = String(percent).padStart(2, '0') + "%";
        }
      } else {
        clearInterval(percentInterval);
      }
    }, 110); // 110ms * 100 = 11 segundos totais de incremento

    // Atrasos aumentados para permitir leitura confortável e criar suspense
    const logLines = [
      { text: "INICIANDO DECRIPTOGRAFIA DE ARQUIVOS...", delay: 200, type: "normal" },
      { text: "ANALISANDO RESPOSTAS DO QUIZ...", delay: 1800, type: "normal" },
      { text: "✓ Conhece o Rodrigo: SIM", delay: 3400, type: "success" },
      { text: "✓ Nick do Alvo verificado: Ron", delay: 5000, type: "success" },
      { text: "✓ Nível de Amizade: MÁXIMO / CRÍTICO", delay: 6600, type: "success" },
      { text: "...", delay: 7800, type: "normal" },
      { text: "PROCESSANDO CRÉDITO E CREDENCIAIS...", delay: 9000, type: "normal" },
      { text: "SISTEMA SEGURO. PERMISSÃO DE ACESSO ENCONTRADA.", delay: 10400, type: "success" }
    ];

    logLines.forEach((log) => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-line ${log.type}`;
        div.innerText = log.text;
        logsContainer.appendChild(div);
        
        // Auto scroll to bottom
        logsContainer.scrollTop = logsContainer.scrollHeight;
        
        // Play small keyboard noise
        playSound('hover');
      }, log.delay);
    });

    // Show ACCESS GRANTED and transition to final screen
    setTimeout(() => {
      playSound('granted');
      grantedBox.style.display = "block";
      
      // Auto transition to final details after 4.5s
      setTimeout(() => {
        // Desativa o visual do Jarvis ao exibir o dossiê final
        document.body.classList.remove('scanning');
        clearInterval(percentInterval);
        loadFinalDossier();
        showScreen('screen-dossier');
      }, 4500);
      
    }, 11800);
  }

  // --- SCREEN 7: DOSSIER AND RSVP ENGINE ---
  function loadFinalDossier() {
    // Load activities
    const actGrid = document.getElementById('dossier-activities-grid');
    actGrid.innerHTML = "";
    CONFIG.evento.atividades.forEach(act => {
      const item = document.createElement('div');
      item.className = 'dossier-item';
      item.innerHTML = `<span class="emoji">${act.emoji}</span> <div class="desc">${act.texto}</div>`;
      actGrid.appendChild(item);
    });

    // Load backpack survival items
    const packGrid = document.getElementById('dossier-backpack-grid');
    packGrid.innerHTML = "";
    CONFIG.evento.oQueLevar.forEach(itemData => {
      const item = document.createElement('div');
      item.className = 'dossier-item';
      item.innerHTML = `<span class="emoji">${itemData.emoji}</span> <div class="desc">${itemData.texto}</div>`;
      packGrid.appendChild(item);
    });

    // Check if guest already RSVP'd
    const rsvpStatus = localStorage.getItem(`rsvp_status_${normalizeName(currentGuestName)}`);
    if (rsvpStatus === 'confirmed') {
      showRsvpSuccessOverlay(false); // Show without resending webhook
    }
  }

  btnConfirmRsvp.addEventListener('click', () => {
    playSound('click');
    confirmRsvp();
  });

  function confirmRsvp() {
    const guestKey = normalizeName(currentGuestName);
    localStorage.setItem(`rsvp_status_${guestKey}`, 'confirmed');
    
    // Trigger canvas visual explosion
    triggerConfettiSparks();

    // Show success overlay
    showRsvpSuccessOverlay(true);

    // Redireciona para o WhatsApp com mensagem personalizada do convidado
    const waText = `🎮 MISSÃO CONCLUÍDA! Eu, ${currentGuestName}, confirmo minha presença no aniversário do Rodrigo! 😎🎉`;
    const waUrl = `https://wa.me/5555991831577?text=${encodeURIComponent(waText)}`;
    window.open(waUrl, '_blank');
  }

  function showRsvpSuccessOverlay(sendWebhook) {
    const confirmedArea = document.getElementById('rsvp-confirmed-area');
    const confirmRsvpBtn = document.getElementById('btn-confirm-rsvp');
    const footerInfoRsvp = document.getElementById('footer-info-rsvp');
    
    if (confirmedArea) confirmedArea.style.display = 'block';
    if (confirmRsvpBtn) confirmRsvpBtn.style.display = 'none';
    if (footerInfoRsvp) footerInfoRsvp.style.display = 'none';
    
    if (sendWebhook && CONFIG.discordWebhookUrl) {
      sendDiscordNotification();
    }
  }

  // Send real-time notification to Discord Webhook
  function sendDiscordNotification() {
    const payload = {
      username: "Sistema de Convites do Rodrigo",
      avatar_url: "https://raw.githubusercontent.com/google/material-design-icons/master/png/action/visibility/materialicons/48dp/2x/baseline_visibility_black_48dp.png",
      content: `🟢 **MISSAO ACEITA!**\nO convidado **${currentGuestName}** descriptografou os arquivos, respondeu o quiz e **confirmou presença** no seu aniversário! 🎮🔥`
    };

    fetch(CONFIG.discordWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    })
    .then(response => {
      console.log("Discord notification successfully dispatched.");
    })
    .catch(error => {
      console.error("Failed to notify Rodrigo on Discord:", error);
    });
  }

  // --- CANVAS RSVP CONFETTI SPARKS ---
  function triggerConfettiSparks() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const sparks = [];
    const colors = ['#00ff66', '#a7f3d0', '#34d399', '#ffffff'];
    
    // Create 150 spark particles at center
    const startX = canvas.width / 2;
    const startY = canvas.height / 2;
    
    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      sparks.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: Math.random() * 0.02 + 0.01
      });
    }

    function animateSparks() {
      let alive = false;
      
      // Draw all sparks
      sparks.forEach(s => {
        if (s.alpha > 0) {
          alive = true;
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.1; // gravity
          s.alpha -= s.decay;
          
          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = s.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#00ff66';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(animateSparks);
      }
    }

    animateSparks();
  }

  // --- ATTACH NAVIGATION FLOW TRIGGERS ---
  btnAcceptMission.addEventListener('click', () => {
    playSound('click');
    showScreen('screen-avatar');
  });

  btnStartTrivia.addEventListener('click', () => {
    playSound('click');
    loadQuestion1();
    showScreen('screen-q1');
  });

  if (btnDownloadTicket) {
    btnDownloadTicket.addEventListener('click', () => {
      playSound('click');
      downloadTicketImage();
    });
  }

  // Gera e faz download de uma credencial personalizada em formato PNG (via HTML5 Canvas)
  function downloadTicketImage() {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');

    // 1. Fundo escuro gamer
    ctx.fillStyle = '#070708';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Grade verde neon de alta tecnologia (Grid lines)
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 30;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // 3. Bordas brilhantes em verde neon
    ctx.strokeStyle = '#00ff66';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00ff66';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    ctx.shadowBlur = 0; // Resetar sombra para os outros elementos

    // 4. Cantoneiras de design cibernético (Brackets)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    const bracketSize = 15;
    const margin = 20;
    const corners = [
      { x: margin, y: margin, dx1: bracketSize, dy1: 0, dx2: 0, dy2: bracketSize },
      { x: canvas.width - margin, y: margin, dx1: -bracketSize, dy1: 0, dx2: 0, dy2: bracketSize },
      { x: margin, y: canvas.height - margin, dx1: bracketSize, dy1: 0, dx2: 0, dy2: -bracketSize },
      { x: canvas.width - margin, y: canvas.height - margin, dx1: -bracketSize, dy1: 0, dx2: 0, dy2: -bracketSize }
    ];
    corners.forEach(c => {
      ctx.beginPath();
      ctx.moveTo(c.x + c.dx1, c.y + c.dy1);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(c.x + c.dx2, c.y + c.dy2);
      ctx.stroke();
    });

    // Helper para desenhar texto estruturado
    function drawText(text, x, y, font, color, align = 'center') {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
    }

    // 5. Cabeçalho / Título
    drawText('CREDENCIAL DE ACESSO EXCLUSIVA', canvas.width / 2, 70, 'bold 15px monospace', '#00ff66');
    drawText('--- ANIVERSÁRIO ---', canvas.width / 2, 105, 'bold 18px sans-serif', '#ffffff');
    
    // Título principal com brilho
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ff66';
    drawText('DO RODRIGO', canvas.width / 2, 150, '900 32px sans-serif', '#00ff66');
    ctx.shadowBlur = 0;

    // Linha divisória
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 180);
    ctx.lineTo(canvas.width - 40, 180);
    ctx.stroke();

    // 6. Bloco do Convidado
    drawText('AGENT_CODE / CONVIDADO:', canvas.width / 2, 220, 'bold 14px monospace', '#86efac');
    
    ctx.fillStyle = 'rgba(0, 255, 102, 0.08)';
    ctx.fillRect(80, 240, canvas.width - 160, 60);
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.4)';
    ctx.strokeRect(80, 240, canvas.width - 160, 60);
    
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#00ff66';
    drawText(currentGuestName.toUpperCase(), canvas.width / 2, 281, '900 26px sans-serif', '#ffffff');
    ctx.shadowBlur = 0;

    // 7. Informações de Coordenadas
    drawText('COORDENADAS DA OPERAÇÃO', canvas.width / 2, 345, 'bold 14px monospace', '#00ff66');

    ctx.fillStyle = 'rgba(12, 14, 18, 0.7)';
    ctx.fillRect(40, 365, canvas.width - 80, 230);
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.15)';
    ctx.strokeRect(40, 365, canvas.width - 80, 230);

    drawText('📅 DATA:', 60, 400, 'bold 14px monospace', '#86efac', 'left');
    drawText('Sábado, 27 de Junho de 2026', 160, 400, 'bold 14px sans-serif', '#ffffff', 'left');

    drawText('🕓 HORÁRIO:', 60, 440, 'bold 14px monospace', '#86efac', 'left');
    drawText('16h00 (Início da Missão & Posadão!)', 160, 440, 'bold 14px sans-serif', '#ffffff', 'left');

    drawText('📍 LOCAL:', 60, 480, 'bold 14px monospace', '#86efac', 'left');
    drawText('Travessa Papa João Paulo 1º, Nº 55 - Pirahy', 160, 480, '13px sans-serif', '#ffffff', 'left');

    drawText('⏰ FIM:', 60, 520, 'bold 14px monospace', '#86efac', 'left');
    drawText('Domingo, 28/06/2026 às 11h30', 160, 520, 'bold 14px sans-serif', '#ffffff', 'left');

    drawText('⚠️ FORMATO:', 60, 565, 'bold 14px monospace', '#facc15', 'left');
    drawText('POSADÃO (DORMIR NO LOCAL)', 160, 565, 'bold 14px sans-serif', '#facc15', 'left');

    // 8. Lista de Equipamentos
    drawText('EQUIPAMENTO DE SOBREVIVÊNCIA', canvas.width / 2, 630, 'bold 14px monospace', '#00ff66');
    
    ctx.fillStyle = 'rgba(12, 14, 18, 0.7)';
    ctx.fillRect(40, 650, canvas.width - 80, 110);
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.15)';
    ctx.strokeRect(40, 650, canvas.width - 80, 110);

    const checklist = [
      '- Escova de dente',
      '- Coberta (está frio!)',
      '- Muda de roupa (para banho opcional)',
      '- Travesseiro não é necessário'
    ];
    checklist.forEach((item, idx) => {
      drawText(item, 60, 680 + (idx * 22), '13px monospace', '#f0fdf4', 'left');
    });

    // 9. Código de Barras Decorativo (Hacker Style)
    const barcodeY = 780;
    const barcodeHeight = 35;
    let currentX = 150;
    ctx.fillStyle = '#00ff66';
    const stripes = [3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 4, 1, 3, 1, 2, 4, 2, 1, 3, 2, 4, 1];
    stripes.forEach(width => {
      ctx.fillRect(currentX, barcodeY, width * 2, barcodeHeight);
      currentX += (width * 2) + 3;
    });

    drawText(`CODENAME: AGENT_${currentGuestName.toUpperCase()}`, canvas.width / 2, 840, '12px monospace', '#86efac');
    drawText('APRESENTE ESTA CREDENCIAL NA ENTRADA DA MISSÃO', canvas.width / 2, 870, 'bold 10px sans-serif', 'rgba(0, 255, 102, 0.5)');

    // Trigger download do arquivo PNG
    const url = canvas.toDataURL("image/png");
    const a = document.createElement('a');
    a.href = url;
    a.download = `Credencial_Missao_Aniversario_${currentGuestName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // RUN SECURITY CHECKUP ON PAGE OPEN
  checkGuestVerification();
});
