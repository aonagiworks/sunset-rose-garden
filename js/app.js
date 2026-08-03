/* Sunset Rose — Minimal: fountain + rose only + music toggle */
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gardenCanvas');
  const ctx = canvas.getContext('2d');

  let flowers = [];
  const activeMode = 'fountain';
  const activeSpecies = 'rose';
  let sizeMultiplier = 1.0;
  let isMouseDown = false;
  let lastX = 0, lastY = 0;

  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');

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