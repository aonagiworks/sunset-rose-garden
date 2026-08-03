/* Sunset Rose — fountain + rose + commands (hapus/auto/screenshot/musik) */
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gardenCanvas');
  const ctx = canvas.getContext('2d');

  let flowers = [];
  const activeMode = 'fountain';
  const activeSpecies = 'rose';
  let sizeMultiplier = 1.0;
  let isMouseDown = false;
  let lastX = 0, lastY = 0;
  let autoInterval = null;

  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');
  const btnClear = document.getElementById('btnClear');
  const btnAuto = document.getElementById('btnAuto');
  const btnShot = document.getElementById('btnShot');

  let musicOn = false;
  let musicUnlocked = false;

  function startMusic() {
    if (musicOn) return;
    bgMusic.volume = 0.35;
    bgMusic.play().then(() => { musicOn = true; updateMusicIcon(); }).catch(() => {});
  }

  function updateMusicIcon() {
    musicToggle.classList.toggle('muted', !musicOn);
    musicToggle.innerHTML = musicOn
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';
  }

  function toggleMusic() {
    if (!musicOn) startMusic();
    else { bgMusic.pause(); musicOn = false; updateMusicIcon(); }
  }

  function showUI() {
    startOverlay.classList.add('hidden');
    startMusic();
    musicUnlocked = true;
  }

  startBtn.addEventListener('click', showUI);
  musicToggle.addEventListener('click', toggleMusic);
  window.addEventListener('pointerdown', () => { if (!musicUnlocked) showUI(); }, { once: true });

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
  }

  function handleInteraction(x, y) {
    for (let i = 0; i < 3; i++) {
      plantFlower(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40);
    }
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.cmd-bar') || e.target.closest('#musicToggle')) return;
    isMouseDown = true;
    lastX = e.clientX;
    lastY = e.clientY;
    handleInteraction(e.clientX, e.clientY);
  });

  window.addEventListener('pointermove', (e) => {
    if (!isMouseDown) return;
    handleInteraction(e.clientX, e.clientY);
  });

  window.addEventListener('pointerup', () => { isMouseDown = false; });

  // --- Commands ---
  // Hapus semua
  btnClear.addEventListener('click', () => {
    flowers = [];
    window.particleSystem.particles = [];
  });

  // Mulai / hentikan hujan otomatis
  btnAuto.addEventListener('click', () => {
    if (autoInterval) {
      clearInterval(autoInterval);
      autoInterval = null;
      btnAuto.classList.remove('on');
      btnAuto.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i><span>Otomatis</span>';
    } else {
      btnAuto.classList.add('on');
      btnAuto.innerHTML = '<i class="fa-solid fa-pause"></i><span>Berhenti</span>';
      autoInterval = setInterval(() => {
        const rx = Math.random() * window.innerWidth;
        const ry = Math.random() * (window.innerHeight * 0.7) + (window.innerHeight * 0.2);
        plantFlower(rx, ry);
      }, 300);
    }
  });

  // Screenshot
  btnShot.addEventListener('click', () => {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'SunsetRose-' + Date.now() + '.png';
    link.href = dataUrl;
    link.click();
  });

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = 0; i < flowers.length; i++) {
      flowers[i].update();
      flowers[i].draw(ctx);
    }
    if (flowers.length > 300) flowers.shift();

    window.particleSystem.update(window.innerWidth, window.innerHeight);
    window.particleSystem.draw(ctx);

    requestAnimationFrame(animate);
  }
  animate();
});