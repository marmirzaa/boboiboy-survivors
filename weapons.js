const BoBoiBoyWeapons = {
  // 1. THUNDER BLADE (Pedang Halilintar) - Melee Slash & Orbit
  drawThunderBlade(ctx, x, y, angle, time, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Outer crimson/red lightning glow
    ctx.shadowColor = '#ff1744';
    ctx.shadowBlur = 15 + Math.sin(time * 20) * 6;

    // Hilt / Handle
    ctx.fillStyle = '#212121';
    ctx.fillRect(-16, -4, 14, 8);
    ctx.fillStyle = '#d50000';
    ctx.fillRect(-4, -9, 5, 18); // Guard

    // Jagged lightning blade
    ctx.beginPath();
    ctx.moveTo(1, -5);
    ctx.lineTo(18, -3);
    ctx.lineTo(14, -7);
    ctx.lineTo(38, -2);
    ctx.lineTo(48, 0); // Sharp tip
    ctx.lineTo(32, 5);
    ctx.lineTo(36, 1);
    ctx.lineTo(12, 6);
    ctx.lineTo(1, 5);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, 48, 0);
    grad.addColorStop(0, '#ff1744');
    grad.addColorStop(0.6, '#ff5252');
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner white core arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(20, Math.sin(time * 35) * 2);
    ctx.lineTo(44, 0);
    ctx.stroke();

    ctx.restore();
  },

  // 2. FIRE CHAKRAM (Cakra Api Blaze) - Spinning Projectile / Boomerang
  drawFireChakram(ctx, x, y, time, radius = 22) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 12); // Fast continuous spin

    ctx.shadowColor = '#ff6d00';
    ctx.shadowBlur = 18;

    // Outer fiery spikes (6 blades)
    ctx.beginPath();
    const spikes = 6;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? radius + 9 : radius - 2;
      const a = (i * Math.PI) / spikes;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#ff3d00';
    ctx.fill();

    // Inner glowing ring
    ctx.beginPath();
    ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffea00';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Hollow center
    ctx.beginPath();
    ctx.arc(0, 0, radius - 9, 0, Math.PI * 2);
    ctx.fillStyle = '#1a0a00';
    ctx.fill();

    ctx.restore();
  },

  // 3. BLIZZOOKA (Ice Cannon) - Directional Frost Blast
  drawBlizzooka(ctx, x, y, angle, time, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 12;

    // Rear grip & dark casing
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(-14, -7, 16, 14);

    // Main crystalline barrel
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(30, -13);
    ctx.lineTo(36, -9);
    ctx.lineTo(36, 9);
    ctx.lineTo(30, 13);
    ctx.lineTo(0, 10);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, -12, 0, 12);
    grad.addColorStop(0, '#84ffff');
    grad.addColorStop(0.5, '#00b0ff');
    grad.addColorStop(1, '#01579b');
    ctx.fillStyle = grad;
    ctx.fill();

    // Barrel muzzle pulse
    const pulse = 3 + Math.sin(time * 10) * 2;
    ctx.fillStyle = '#e0f7fa';
    ctx.beginPath();
    ctx.ellipse(37, 0, pulse, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // 4. QUAKE FIST (Tangan Gempa) - Heavy Ground-Slam Gauntlet
  drawQuakeFist(ctx, x, y, angle, slamProgress = 0, scale = 1) {
    // slamProgress goes from 0 (idle) to 1 (impact)
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const punchScale = scale * (1 + Math.sin(slamProgress * Math.PI) * 0.45);
    ctx.scale(punchScale, punchScale);

    ctx.shadowColor = '#ffb300';
    ctx.shadowBlur = 10 + slamProgress * 15;

    // Impact shockwave ring when slamming
    if (slamProgress > 0.2) {
      ctx.beginPath();
      ctx.arc(10, 0, 18 + slamProgress * 35, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 193, 7, ${1 - slamProgress})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Rock gauntlet body
    ctx.fillStyle = '#5d4037';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-12, -14, 28, 28, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing golden knuckle plates
    ctx.fillStyle = '#ffca28';
    for (let i = -9; i <= 9; i += 9) {
      ctx.fillRect(10, i - 2.5, 7, 5);
    }

    ctx.restore();
  },

  // 5. LEAF SHURIKEN (Lontaran Daun) - Rapid Spinning Projectile
  drawLeafShuriken(ctx, x, y, time, radius = 16) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 16);

    ctx.shadowColor = '#76ff03';
    ctx.shadowBlur = 10;

    // 4 sharp leaf blades
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(radius * 0.6, -radius * 0.55, radius, 0);
      ctx.quadraticCurveTo(radius * 0.6, radius * 0.55, 0, 0);
      ctx.fillStyle = '#00e676';
      ctx.fill();
      ctx.strokeStyle = '#1b5e20';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Center core
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ccff90';
    ctx.fill();

    ctx.restore();
  }
};
