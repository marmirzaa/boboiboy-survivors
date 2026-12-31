/**
 * BoBoiBoy Survivors - Comic-Styled Canvas Renderer (Musim 2 inspired)
 * Adds ink outlines, cel-shaded highlights, layered caps/visors, and optional sprite overrides.
 */
const ComicChars = (() => {
  const spriteCache = new Map();

  const PALETTES = {
    boboiboy: { skin: '#f2b88a', shadow: '#c87d55', hair: '#3b2314', cap: '#ff5a1f', trim: '#ffd23f', accent: '#ff2e3a', visor: '#1b1e2b', gear: 'cap-wings' },
    gopal:    { skin: '#c9855b', shadow: '#8f5232', hair: '#241914', cap: '#b8292f', trim: '#ffb703', accent: '#2ec4b6', visor: '#241914', gear: 'goggles' },
    yaya:     { skin: '#f6c7a8', shadow: '#c98e72', hair: '#4a2545', cap: '#ff69b4', trim: '#ffe66d', accent: '#b366ff', visor: '#3a1c47', gear: 'visor' },
    ying:     { skin: '#f7d5be', shadow: '#c89b82', hair: '#1d2233', cap: '#2b2d42', trim: '#4cc9f0', accent: '#72efdd', visor: '#111827', gear: 'mask' },
    fang:     { skin: '#edd2c4', shadow: '#b58d86', hair: '#2b1b47', cap: '#3c1642', trim: '#c77dff', accent: '#9d4edd', visor: '#ff4d6d', gear: 'fang-visor' },
    adudu:    { skin: '#52b788', shadow: '#2d6a4f', hair: '#1b4332', cap: '#40916c', trim: '#d8f3dc', accent: '#ff595e', visor: '#e63946', gear: 'antennae' },
    kaizo:    { skin: '#23263a', shadow: '#111320', hair: '#141624', cap: '#1b1f36', trim: '#ff2e55', accent: '#ff758f', visor: '#ff2e55', gear: 'cape' },
    sai:      { skin: '#f1c29b', shadow: '#be8560', hair: '#2c3e50', cap: '#1d6fa5', trim: '#ffd166', accent: '#48cae4', visor: '#023e8a', gear: 'crest' }
  };

  function setSprite(key, src) {
    const img = new Image();
    img.src = src;
    spriteCache.set(key, img);
  }

  function inkStroke(ctx, width = 2.6, color = '#120e18') {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  function drawComicBust(ctx, id, cx, cy, s, opts = {}) {
    const key = String(id || 'boboiboy').toLowerCase();
    const pal = PALETTES[key] || PALETTES.boboiboy;
    const t = opts.time || 0;
    const lean = opts.lean || 0;
    const hit = opts.hitFlash ? 1 : 0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lean * 0.14);

    // Comic halftone / speed-aura backing
    const aura = ctx.createRadialGradient(0, -s * 0.08, s * 0.1, 0, 0, s * 0.72);
    aura.addColorStop(0, `${pal.accent}55`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders / comic hoodie collar
    ctx.beginPath();
    ctx.moveTo(-s * 0.56, s * 0.62);
    ctx.quadraticCurveTo(-s * 0.45, s * 0.16, 0, s * 0.18);
    ctx.quadraticCurveTo(s * 0.45, s * 0.16, s * 0.56, s * 0.62);
    ctx.closePath();
    ctx.fillStyle = hit ? '#ffffff' : pal.cap;
    ctx.fill();
    // Cel shadow on right shoulder
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(10,12,24,0.34)';
    ctx.fillRect(s * 0.06, s * 0.14, s * 0.6, s * 0.55);
    ctx.restore();
    inkStroke(ctx, Math.max(2, s * 0.055));

    // Jaw / head with comic chin taper
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, -s * 0.16);
    ctx.quadraticCurveTo(-s * 0.36, s * 0.24, 0, s * 0.34);
    ctx.quadraticCurveTo(s * 0.36, s * 0.24, s * 0.34, -s * 0.16);
    ctx.quadraticCurveTo(0, -s * 0.46, -s * 0.34, -s * 0.16);
    ctx.closePath();
    ctx.fillStyle = hit ? '#ffffff' : pal.skin;
    ctx.fill();
    // Cel shadow band
    ctx.save();
    ctx.clip();
    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(s * 0.24, s * 0.08, s * 0.24, s * 0.38, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    inkStroke(ctx, Math.max(2, s * 0.055));

    // Angled comic brows & sharp eyes
    const eyeY = s * 0.01;
    ctx.strokeStyle = '#120e18';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(-s * 0.25, eyeY - s * 0.11);
    ctx.lineTo(-s * 0.05, eyeY - s * 0.06);
    ctx.moveTo(s * 0.25, eyeY - s * 0.11);
    ctx.lineTo(s * 0.05, eyeY - s * 0.06);
    ctx.stroke();

    for (const dir of [-1, 1]) {
      const ex = dir * s * 0.14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + s * 0.02, s * 0.08, s * 0.055, dir * -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(ex + dir * s * 0.015, eyeY + s * 0.025, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - s * 0.015, eyeY, s * 0.016, 0, Math.PI * 2);
      ctx.fill();
    }

    // Confident comic grin
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, s * 0.17);
    ctx.quadraticCurveTo(0, s * 0.27, s * 0.15, s * 0.16);
    ctx.strokeStyle = '#120e18';
    ctx.lineWidth = Math.max(1.8, s * 0.042);
    ctx.stroke();

    // Layered cap / headgear
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.14);
    ctx.quadraticCurveTo(0, -s * 0.66, s * 0.42, -s * 0.14);
    ctx.closePath();
    ctx.fillStyle = pal.cap;
    ctx.fill();
    inkStroke(ctx, Math.max(2, s * 0.055));

    // Visor / peak stripe
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, -s * 0.14);
    ctx.quadraticCurveTo(0, -s * 0.26, s * 0.48, -s * 0.08);
    ctx.lineTo(s * 0.34, -s * 0.03);
    ctx.quadraticCurveTo(0, -s * 0.15, -s * 0.36, -s * 0.08);
    ctx.closePath();
    ctx.fillStyle = pal.trim;
    ctx.fill();
    inkStroke(ctx, Math.max(1.6, s * 0.04));

    // Rim highlight on front edge
    ctx.strokeStyle = `rgba(255,255,255,${0.55 + Math.sin(t * 6) * 0.15})`;
    ctx.lineWidth = Math.max(1.4, s * 0.032);
    ctx.beginPath();
    ctx.arc(0, -s * 0.06, s * 0.39, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();

    ctx.restore();
  }

  function drawPortrait(ctx, charId, x, y, size, opts = {}) {
    const cached = spriteCache.get(charId);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      ctx.drawImage(cached, x, y, size, size);
      return;
    }
    drawComicBust(ctx, charId, x + size / 2, y + size * 0.56, size * 0.72, opts);
  }

  function drawHero(ctx, charId, x, y, opts = {}) {
    const radius = opts.radius || 22;
    const vx = opts.vx || 0;
    const vy = opts.vy || 0;
    const speed = Math.hypot(vx, vy);
    const lean = Math.max(-1, Math.min(1, vx / 260));
    const bob = speed > 10 ? Math.abs(Math.sin((opts.time || 0) * 12)) * 3.5 : Math.sin((opts.time || 0) * 3) * 1.5;

    ctx.save();
    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y + radius * 0.85, radius * 0.82, radius * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Action speed-lines when moving
    if (speed > 40) {
      const ang = Math.atan2(vy, vx) + Math.PI;
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.45)';
      ctx.lineWidth = 2;
      for (const offset of [-0.35, 0, 0.35]) {
        const a = ang + offset;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * radius * 0.9, y + Math.sin(a) * radius * 0.9);
        ctx.lineTo(x + Math.cos(a) * radius * 1.75, y + Math.sin(a) * radius * 1.75);
        ctx.stroke();
      }
    }

    drawPortrait(ctx, charId, x - radius, y - radius - bob, radius * 2, { ...opts, lean });
    ctx.restore();
  }

  return { setSprite, drawPortrait, drawHero };
})();
