/* Procedural Plant & Flower Growth Engine */
class Flower {
  constructor(startX, startY, targetHeight, species = 'rose', scaleMultiplier = 1.0) {
    this.startX = startX;
    this.startY = startY;
    this.targetHeight = targetHeight * scaleMultiplier;
    this.species = species;
    this.scale = scaleMultiplier;

    this.stemProgress = 0;
    this.bloomProgress = 0;
    this.growthSpeed = 0.02 + Math.random() * 0.01;
    this.bloomSpeed = 0.025 + Math.random() * 0.015;

    const curveOffset = (Math.random() - 0.5) * 80 * this.scale;
    this.controlX1 = this.startX + curveOffset;
    this.controlY1 = this.startY - this.targetHeight * 0.4;
    this.controlX2 = this.startX - curveOffset * 0.5;
    this.controlY2 = this.startY - this.targetHeight * 0.7;
    this.endX = this.startX + curveOffset * 0.8;
    this.endY = this.startY - this.targetHeight;

    this.currentX = this.startX;
    this.currentY = this.startY;

    this.leaves = [];
    const leafCount = Math.floor(Math.random() * 3) + 2;
    for (let i = 0; i < leafCount; i++) {
      this.leaves.push({
        atStemRatio: 0.3 + (i / leafCount) * 0.5,
        side: i % 2 === 0 ? 1 : -1,
        size: (12 + Math.random() * 10) * this.scale,
        angle: (Math.PI / 4 + Math.random() * 0.2) * (i % 2 === 0 ? 1 : -1)
      });
    }

    this.initSpeciesParams();
    this.soundPlayed = false;
  }

  initSpeciesParams() {
    const speciesList = ['sakura', 'rose', 'sunflower', 'lavender', 'lotus'];
    if (this.species === 'random') {
      this.species = speciesList[Math.floor(Math.random() * speciesList.length)];
    }

    switch (this.species) {
      case 'sakura':
        this.petalCount = 5;
        this.petalColor = '#ffb7c5';
        this.centerColor = '#ffd1dc';
        this.stamenColor = '#ff4d6d';
        this.radius = 28 * this.scale;
        break;
      case 'rose':
        this.petalCount = 16;
        this.petalColor = '#ff2a5f';
        this.centerColor = '#800f2f';
        this.stamenColor = '#ff8fa3';
        this.radius = 34 * this.scale;
        break;
      case 'sunflower':
        this.petalCount = 24;
        this.petalColor = '#ffcc00';
        this.centerColor = '#4a2c00';
        this.stamenColor = '#ffa200';
        this.radius = 42 * this.scale;
        break;
      case 'lavender':
        this.petalCount = 18;
        this.petalColor = '#c77dff';
        this.centerColor = '#7b2cbf';
        this.stamenColor = '#e0aaff';
        this.radius = 22 * this.scale;
        break;
      case 'lotus':
        this.petalCount = 14;
        this.petalColor = '#ff70a6';
        this.centerColor = '#ffe08a';
        this.stamenColor = '#ff9ebb';
        this.radius = 38 * this.scale;
        break;
      default:
        this.petalCount = 5;
        this.petalColor = '#ffb7c5';
        this.radius = 25 * this.scale;
    }
  }

  getBezierPoint(t) {
    const invT = 1 - t;
    const x = Math.pow(invT, 3) * this.startX +
              3 * Math.pow(invT, 2) * t * this.controlX1 +
              3 * invT * Math.pow(t, 2) * this.controlX2 +
              Math.pow(t, 3) * this.endX;
    const y = Math.pow(invT, 3) * this.startY +
              3 * Math.pow(invT, 2) * t * this.controlY1 +
              3 * invT * Math.pow(t, 2) * this.controlY2 +
              Math.pow(t, 3) * this.endY;
    return { x, y };
  }

  update() {
    if (this.stemProgress < 1.0) {
      this.stemProgress += this.growthSpeed;
      if (this.stemProgress > 1.0) this.stemProgress = 1.0;
      const p = this.getBezierPoint(this.stemProgress);
      this.currentX = p.x;
      this.currentY = p.y;
    } else if (this.bloomProgress < 1.0) {
      if (!this.soundPlayed) {
        window.soundEngine.playBloomSound();
        window.particleSystem.spawnPetalBurst(this.endX, this.endY, this.petalColor, 8);
        this.soundPlayed = true;
      }
      this.bloomProgress += this.bloomSpeed;
      if (this.bloomProgress > 1.0) this.bloomProgress = 1.0;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.lineWidth = 3.5 * this.scale;
    ctx.strokeStyle = '#2d6a4f';
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = Math.max(10, Math.floor(this.stemProgress * 30));
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * this.stemProgress;
      const pt = this.getBezierPoint(t);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    for (const leaf of this.leaves) {
      if (this.stemProgress >= leaf.atStemRatio) {
        const leafProgress = Math.min(1.0, (this.stemProgress - leaf.atStemRatio) * 3);
        const pt = this.getBezierPoint(leaf.atStemRatio);
        this.drawLeaf(ctx, pt.x, pt.y, leaf.angle, leaf.size * leafProgress, leaf.side);
      }
    }

    if (this.stemProgress >= 0.95) {
      this.drawFlowerHead(ctx, this.endX, this.endY);
    }

    ctx.restore();
  }

  drawLeaf(ctx, x, y, angle, size, side) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * side);
    ctx.fillStyle = '#40916c';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.5, -size * 0.4, size, 0);
    ctx.quadraticCurveTo(size * 0.5, size * 0.4, 0, 0);
    ctx.fill();
    ctx.strokeStyle = '#52b788';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.8, 0);
    ctx.stroke();
    ctx.restore();
  }

  drawFlowerHead(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    const currentRadius = this.radius * (0.2 + 0.8 * this.bloomProgress);
    ctx.shadowColor = 'rgba(255,60,80,0.35)';
    ctx.shadowBlur = 8 * this.bloomProgress;

    switch (this.species) {
      case 'rose':
        this.drawRosePetals(ctx, currentRadius);
        break;
      case 'sunflower':
        this.drawSunflowerPetals(ctx, currentRadius);
        break;
      case 'lavender':
        this.drawLavenderSpike(ctx, currentRadius);
        break;
      default:
        this.drawRadialPetals(ctx, currentRadius);
        break;
    }
    ctx.restore();
  }

  drawRadialPetals(ctx, r) {
    const count = this.petalCount;
    const angleStep = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = this.petalColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.4, r, 0);
      ctx.quadraticCurveTo(r * 0.5, r * 0.4, 0, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(r * 0.4, 0, r * 0.25, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = this.centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.stamenColor;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = Math.cos(a) * (r * 0.18);
      const sy = Math.sin(a) * (r * 0.18);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 * this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawRosePetals(ctx, r) {
    const layers = 4;
    for (let l = layers; l >= 1; l--) {
      const layerRadius = (r * l) / layers;
      const count = 4 + l * 2;
      const angleStep = (Math.PI * 2) / count;
      for (let i = 0; i < count; i++) {
        const angle = i * angleStep + (l * 0.3);
        ctx.save();
        ctx.rotate(angle);
        ctx.fillStyle = l % 2 === 0 ? this.petalColor : '#c9184a';
        ctx.beginPath();
        ctx.arc(layerRadius * 0.4, 0, layerRadius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.fillStyle = this.centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSunflowerPetals(ctx, r) {
    const count = this.petalCount;
    const angleStep = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const angle = i * angleStep;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = this.petalColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.3, -r * 0.18, r, 0);
      ctx.quadraticCurveTo(r * 0.3, r * 0.18, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = this.centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcc00';
    for (let i = 0; i < 20; i++) {
      const phi = i * 137.5 * (Math.PI / 180);
      const rad = Math.sqrt(i) * (r * 0.08);
      ctx.beginPath();
      ctx.arc(Math.cos(phi) * rad, Math.sin(phi) * rad, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLavenderSpike(ctx, r) {
    const florets = 14;
    for (let i = 0; i < florets; i++) {
      const fy = -i * (r * 0.25);
      const side = i % 2 === 0 ? 1 : -1;
      ctx.save();
      ctx.translate(side * 6, fy);
      ctx.fillStyle = this.petalColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.25, r * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

window.Flower = Flower;