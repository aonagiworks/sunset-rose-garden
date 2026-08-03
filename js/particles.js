/* Ambient Particles, Falling Petals & Dandelion Seeds System */
class ParticleSystem {
  constructor() {
    this.particles = [];
    this.maxParticles = 200;
    this.wind = 0.4;
  }

  setWind(speed) {
    this.wind = (speed / 100) * 2 - 0.5;
  }

  addAmbientPollen(width, height) {
    if (this.particles.length < this.maxParticles) {
      this.particles.push({
        type: 'firefly',
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 2.5 + 1,
        color: ['#ffb38a', '#ffd9a0', '#ff7a8a', '#ffd0d0'][Math.floor(Math.random() * 4)],
        alpha: Math.random() * 0.7 + 0.2,
        pulseSpeed: Math.random() * 0.05 + 0.02
      });
    }
  }

  spawnPetalBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      this.particles.push({
        type: 'petal',
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 6 + 4,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.1,
        color: color,
        alpha: 1.0,
        life: 1.0,
        decay: Math.random() * 0.008 + 0.004
      });
    }
  }

  spawnDandelionSeed(x, y) {
    const angle = (Math.random() - 0.5) * Math.PI;
    const speed = Math.random() * 2 + 1;
    this.particles.push({
      type: 'dandelion',
      x: x, y: y,
      vx: Math.cos(angle) * speed + this.wind * 2,
      vy: -Math.abs(Math.sin(angle) * speed) - 0.5,
      size: Math.random() * 8 + 6,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.05,
      alpha: 1.0,
      life: 1.0,
      decay: Math.random() * 0.003 + 0.002
    });
  }

  update(width, height) {
    if (Math.random() < 0.3) this.addAmbientPollen(width, height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (p.type === 'firefly') {
        p.x += p.vx + this.wind * 0.5;
        p.y += p.vy;
        p.alpha += Math.sin(Date.now() * p.pulseSpeed) * 0.02;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      } else if (p.type === 'petal') {
        p.x += p.vx + this.wind;
        p.y += p.vy + 0.4;
        p.rotation += p.vRot;
        p.life -= p.decay;
        p.alpha = Math.max(0, p.life);
        if (p.life <= 0 || p.y > height) this.particles.splice(i, 1);
      } else if (p.type === 'dandelion') {
        p.x += p.vx + this.wind * 1.5;
        p.y += p.vy + Math.sin(Date.now() * 0.003 + p.x) * 0.3;
        p.rotation += p.vRot;
        p.life -= p.decay;
        p.alpha = Math.max(0, p.life);
        if (p.life <= 0 || p.x > width + 50 || p.y < -50) this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.type === 'firefly') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (p.type === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'dandelion') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, p.size);
        ctx.stroke();
        for (let a = -Math.PI / 3; a <= Math.PI / 3; a += Math.PI / 8) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.sin(a) * (p.size * 0.8), -Math.cos(a) * (p.size * 0.8));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
}

window.particleSystem = new ParticleSystem();