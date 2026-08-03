/* Sunset Rose — Main Application Orchestrator */
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gardenCanvas');
  const ctx = canvas.getContext('2d');

  let flowers = [];
  let activeMode = 'fountain';
  let activeSpecies = 'rose';
  let sizeMultiplier = 1.0;
  let isMouseDown = false;
  let lastX = 0;
  let lastY = 0;
  let autoMeadowInterval = null;
  let totalFlowerCount = 0;

  const uiOverlay = document.getElementById('uiOverlay');
  const btnShowUI = document.getElementById('btnShowUI');
  const btnHideUI = document.getElementById('btnHideUI');
  const btnAutoMeadow = document.getElementById('btnAutoMeadow');
  const btnClearCanvas = document.getElementById('btnClearCanvas');
  const btnScreenshot = document.getElementById('btnScreenshot');
  const btnAudioToggle = document.getElementById('btnAudioToggle');
  const flowerCountEl = document.getElementById('flowerCount');
  const hintTextEl = document.getElementById('hintText');
  const windSlider = document.getElementById('windSlider');
  const sizeSlider = document.getElementById('sizeSlider');
  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const bgMusic = document.getElementById('bgMusic');

  let musicOn = false;

  function startMusic() {
    if (musicOn) return;
    bgMusic.volume = 0.35;
    bgMusic.play().then(() => {
      musicOn = true;
    }).catch(() => {
      musicOn = false;
    });
  }

  function toggleMusic() {
    if (!musicOn) {
      startMusic();
    } else {
      bgMusic.pause();
      musicOn = false;
    }
  }

  // Start button = first gesture → unlock + play
  startBtn.addEventListener('click', () => {
    startOverlay.style.opacity = '0';
    setTimeout(() => startOverlay.style.display = 'none', 500);
    startMusic();
  });

  // Also unlock on any first interaction
  let musicUnlocked = false;
  window.addEventListener('pointerdown', () => {
    if (!musicUnlocked) {
      musicUnlocked = true;
      if (!musicOn) startMusic();
    }
  }, { once: false });

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function plantFlower(x, y) {
    const targetHeight = Math.random() * 180 + 120;
    const groundY = window.innerHeight + 30;
    const flower = new Flower(x, groundY, targetHeight, activeSpecies, sizeMultiplier);
    flowers.push(flower);
    totalFlowerCount++;
    flowerCountEl.textContent = totalFlowerCount;
  }

  function handleInteraction(x, y) {
    if (activeMode === 'click' || activeMode === 'drag') {
      plantFlower(x, y);
    } else if (activeMode === 'fountain') {
      for (let i = 0; i < 3; i++) {
        plantFlower(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40);
      }
    } else if (activeMode === 'dandelion') {
      for (let i = 0; i < 15; i++) {
        window.particleSystem.spawnDandelionSeed(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40);
      }
      window.soundEngine.playSparkleSound();
    }
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ui-overlay') || e.target.closest('.btn-show-ui')) return;
    isMouseDown = true;
    lastX = e.clientX;
    lastY = e.clientY;
    handleInteraction(e.clientX, e.clientY);
  });

  window.addEventListener('pointermove', (e) => {
    if (!isMouseDown) return;
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (activeMode === 'drag' && dist > 35) {
      handleInteraction(e.clientX, e.clientY);
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (activeMode === 'fountain' || activeMode === 'dandelion') {
      handleInteraction(e.clientX, e.clientY);
    }
  });

  window.addEventListener('pointerup', () => {
    isMouseDown = false;
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeMode = btn.dataset.mode;
      updateHintText();
    });
  });

  document.querySelectorAll('.flower-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.flower-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeSpecies = chip.dataset.flower;
    });
  });

  windSlider.addEventListener('input', (e) => {
    window.particleSystem.setWind(parseFloat(e.target.value));
  });

  sizeSlider.addEventListener('input', (e) => {
    sizeMultiplier = parseFloat(e.target.value) / 100;
  });

  btnAutoMeadow.addEventListener('click', () => {
    if (autoMeadowInterval) {
      clearInterval(autoMeadowInterval);
      autoMeadowInterval = null;
      btnAutoMeadow.classList.remove('btn-glow');
      btnAutoMeadow.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> <span>Auto</span>';
    } else {
      btnAutoMeadow.classList.add('btn-glow');
      btnAutoMeadow.innerHTML = '<i class="fa-solid fa-pause"></i> <span>Stop</span>';
      autoMeadowInterval = setInterval(() => {
        const randomX = Math.random() * window.innerWidth;
        const randomY = Math.random() * (window.innerHeight * 0.7) + (window.innerHeight * 0.2);
        plantFlower(randomX, randomY);
      }, 350);
    }
  });

  btnClearCanvas.addEventListener('click', () => {
    flowers = [];
    totalFlowerCount = 0;
    flowerCountEl.textContent = '0';
    window.particleSystem.particles = [];
  });

  btnAudioToggle.addEventListener('click', () => {
    toggleMusic();
    const isMuted = !musicOn;
    if (isMuted) {
      btnAudioToggle.classList.add('muted');
      btnAudioToggle.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
    } else {
      btnAudioToggle.classList.remove('muted');
      btnAudioToggle.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
    }
  });

  btnHideUI.addEventListener('click', () => {
    uiOverlay.classList.add('hidden-ui');
    btnShowUI.classList.remove('hidden');
  });

  btnShowUI.addEventListener('click', () => {
    uiOverlay.classList.remove('hidden-ui');
    btnShowUI.classList.add('hidden');
  });

  btnScreenshot.addEventListener('click', () => {
    uiOverlay.classList.add('hidden-ui');
    setTimeout(() => {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'SunsetRose-Garden-' + Date.now() + '.png';
      link.href = dataUrl;
      link.click();
      uiOverlay.classList.remove('hidden-ui');
    }, 100);
  });

  function updateHintText() {
    switch (activeMode) {
      case 'click':
        hintTextEl.textContent = 'Klik atau tap layar untuk menanam bunga!';
        break;
      case 'drag':
        hintTextEl.textContent = 'Geser kuas di layar untuk membuat jalur bunga mekar!';
        break;
      case 'fountain':
        hintTextEl.textContent = 'Tahan lalu geser — air terjun mawar merah!';
        break;
      case 'dandelion':
        hintTextEl.textContent = 'Klik/usap untuk menyebarkan ratusan benih di angin!';
        break;
    }
  }
  updateHintText();

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = 0; i < flowers.length; i++) {
      flowers[i].update();
      flowers[i].draw(ctx);
    }

    if (flowers.length > 300) {
      flowers.shift();
    }

    window.particleSystem.update(window.innerWidth, window.innerHeight);
    window.particleSystem.draw(ctx);

    requestAnimationFrame(animate);
  }

  animate();
});