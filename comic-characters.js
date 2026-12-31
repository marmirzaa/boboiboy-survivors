/**
 * BoBoiBoy Survivors — Official-Style Comic Character & Boss Renderer
 * Researched from BoBoiBoy Original, Movie, Galaxy & Season 2 designs.
 * Normalized -50..+50 coordinate space for crisp framing at any resolution.
 */
const ComicChars = (() => {
  const spriteCache = new Map();
  const INK = '#120e18';

  function setSprite(key, src) {
    const img = new Image();
    img.src = src;
    spriteCache.set(String(key).toLowerCase(), img);
  }

  function rRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else {
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
  }

  function ink(ctx, w = 3.2, color = INK) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
  }

  function drawEye(ctx, x, y, rx, ry, iris, glare = true, lid = 0) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = iris;
    ctx.beginPath(); ctx.ellipse(x + rx * 0.08, y + ry * 0.06, rx * 0.62, ry * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111018';
    ctx.beginPath(); ctx.arc(x + rx * 0.08, y + ry * 0.08, rx * 0.34, 0, Math.PI * 2); ctx.fill();
    if (glare) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x - rx * 0.28, y - ry * 0.32, Math.max(1.2, rx * 0.24), 0, Math.PI * 2); ctx.fill();
    }
    if (lid > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, ry * lid);
    }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // BoBoiBoy elemental palettes (matching wiki & Musim 2 comic!)
  const BBB_FORMS = {
    default:          { cap: '#ff6a13', brim: '#ffd23f', vest: '#ff7a18', shirt: '#1d1e26', crest: '#ffe14a', eye: '#5a321a', sym: 'bolt' },
    keris_petir:      { cap: '#26262d', brim: '#ffe14a', vest: '#33343d', shirt: '#18181f', crest: '#ffe14a', eye: '#8f6b00', sym: 'bolt' },
    pedang_halilintar:{ cap: '#1c1c22', brim: '#ff2b3f', vest: '#c9202e', shirt: '#18181e', crest: '#ff2b3f', eye: '#ff1e35', sym: 'bolt' },
    wind:             { cap: '#1e4e9e', brim: '#ffffff', vest: '#2563eb', shirt: '#152c52', crest: '#ffe14a', eye: '#1d4ed8', sym: 'swirl' },
    taufan:           { cap: '#153e8c', brim: '#7df9ff', vest: '#1d74f5', shirt: '#0e244d', crest: '#ffd43b', eye: '#00a8ff', sym: 'swirl' },
    earth:            { cap: '#634124', brim: '#ffd43b', vest: '#9c622b', shirt: '#2b1e14', crest: '#ffd43b', eye: '#5c3c1b', sym: 'diamond' },
    gempa:            { cap: '#242429', brim: '#ffaa22', vest: '#2e2f36', shirt: '#c92a2a', crest: '#ffe14a', eye: '#e67700', sym: 'diamond' },
    fire:             { cap: '#c92a2a', brim: '#ffd43b', vest: '#e8590c', shirt: '#2b1713', crest: '#ffd43b', eye: '#b52b14', sym: 'flame' },
    blaze:            { cap: '#ff4800', brim: '#ffe64a', vest: '#ff7b00', shirt: '#241410', crest: '#ff2e2e', eye: '#ff4800', sym: 'flame' },
    ice:              { cap: '#1c7ed6', brim: '#e7f5ff', vest: '#339af0', shirt: '#13314d', crest: '#a5f3ff', eye: '#0c8599', sym: 'drop' },
    ais:              { cap: '#0b7285', brim: '#ffffff', vest: '#22b8cf', shirt: '#0c3547', crest: '#99e9f2', eye: '#00cfff', sym: 'drop' },
    thorn:            { cap: '#2b8a3e', brim: '#d8f5a2', vest: '#40c057', shirt: '#f4fce3', crest: '#ffe066', eye: '#2b8a3e', sym: 'leaf' },
    duri:             { cap: '#1d5e28', brim: '#a9e34b', vest: '#2f9e44', shirt: '#1b2b1d', crest: '#ffe066', eye: '#37b24d', sym: 'leaf' },
    solar:            { cap: '#e6a800', brim: '#ffffff', vest: '#ffd43b', shirt: '#f8f9fa', crest: '#ff922b', eye: '#e67700', sym: 'star' },
    cahaya_s:         { cap: '#f8f9fa', brim: '#ff922b', vest: '#ffd43b', shirt: '#dee2e6', crest: '#ff922b', eye: '#ff922b', sym: 'star' }
  };

  function drawCapSymbol(ctx, sym, color) {
    ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    if (sym === 'bolt') {
      ctx.beginPath(); ctx.moveTo(2, -39); ctx.lineTo(-5, -28); ctx.lineTo(1, -28); ctx.lineTo(-2, -19); ctx.lineTo(6, -31); ctx.lineTo(0, -31); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (sym === 'flame') {
      ctx.beginPath(); ctx.moveTo(0, -39); ctx.quadraticCurveTo(8, -28, 0, -21); ctx.quadraticCurveTo(-8, -28, 0, -39); ctx.fill(); ctx.stroke();
    } else if (sym === 'leaf') {
      ctx.beginPath(); ctx.ellipse(0, -30, 4.5, 8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (sym === 'star') {
      ctx.beginPath(); ctx.arc(0, -30, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(6, -30); ctx.lineTo(0, -22); ctx.lineTo(-6, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* =========================================================
     INDIVIDUAL HERO RENDERERS (Each 100% unique!)
     ========================================================= */
  const DRAW_HERO = {
    boboiboy(ctx, opts) {
      const f = BBB_FORMS[opts.form] || BBB_FORMS.default;
      // Neck + vest shoulders (orange/form vest over black long-sleeve shirt)
      ctx.fillStyle = f.shirt;
      ctx.beginPath(); ctx.moveTo(-30, 48); ctx.quadraticCurveTo(-24, 18, 0, 18); ctx.quadraticCurveTo(24, 18, 30, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = f.vest;
      ctx.beginPath(); ctx.moveTo(-20, 48); ctx.lineTo(-18, 20); ctx.lineTo(-4, 22); ctx.lineTo(-4, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.5);
      ctx.beginPath(); ctx.moveTo(20, 48); ctx.lineTo(18, 20); ctx.lineTo(4, 22); ctx.lineTo(4, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.5);
      // Glowing Power Watch on wrist
      ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(21, 36, 5.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);

      // Ears + Face (slightly tan with subtle cheek freckles!)
      ctx.fillStyle = '#eab385';
      ctx.beginPath(); ctx.ellipse(-24, 0, 5.5, 7.5, -0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);
      ctx.beginPath(); ctx.ellipse(24, 0, 5.5, 7.5, 0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);

      ctx.fillStyle = '#f2bf94';
      ctx.beginPath(); ctx.moveTo(-23, -10); ctx.quadraticCurveTo(-23, 18, 0, 24); ctx.quadraticCurveTo(23, 18, 23, -10); ctx.quadraticCurveTo(0, -28, -23, -10); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#d49464'; ctx.beginPath(); ctx.ellipse(18, 6, 15, 25, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ink(ctx, 3);

      // Signature freckles!
      ctx.fillStyle = '#b8764b';
      for (const [fx, fy] of [[-14, 7], [-10, 9], [-12, 11], [14, 7], [10, 9], [12, 11]]) {
        ctx.beginPath(); ctx.arc(fx, fy, 1.3, 0, Math.PI * 2); ctx.fill();
      }

      // Dark brown hair bangs + iconic SINGULAR WHITE HAIR STREAK!
      ctx.fillStyle = '#332016';
      ctx.beginPath(); ctx.moveTo(-25, -8); ctx.lineTo(-17, 1); ctx.lineTo(-10, -9); ctx.lineTo(-2, -1); ctx.lineTo(6, -10); ctx.lineTo(14, -1); ctx.lineTo(25, -9); ctx.lineTo(22, -20); ctx.lineTo(-22, -20); ctx.closePath(); ctx.fill(); ink(ctx, 2.3);
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(-1, -1); ctx.lineTo(4, -11); ctx.closePath(); ctx.fill(); ink(ctx, 1.6);

      // Expressive eyes & confident eyebrows
      drawEye(ctx, -10, 2, 6.2, 6.5, f.eye);
      drawEye(ctx, 10, 2, 6.2, 6.5, f.eye);
      ctx.strokeStyle = '#241710'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-17, -6); ctx.lineTo(-5, -5); ctx.moveTo(17, -6); ctx.lineTo(5, -5); ctx.stroke();
      // Smile / smirk
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-7, 14); ctx.quadraticCurveTo(0, 19, 8, 13); ctx.stroke();

      // Iconic Dino Cap with 3 WHITE SPIKES on top!
      ctx.fillStyle = '#ffffff';
      for (const [sx, sy, h] of [[-12, -33, 12], [0, -37, 14], [12, -33, 12]]) {
        ctx.beginPath(); ctx.moveTo(sx - 6, sy + 5); ctx.lineTo(sx, sy - h); ctx.lineTo(sx + 6, sy + 5); ctx.closePath(); ctx.fill(); ink(ctx, 2.4);
      }
      ctx.fillStyle = f.cap;
      ctx.beginPath(); ctx.arc(0, -14, 26, Math.PI * 1.02, Math.PI * -0.02); ctx.quadraticCurveTo(0, -19, -26, -14); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      // Curved peak brim
      ctx.fillStyle = f.brim;
      ctx.beginPath(); ctx.ellipse(0, -13, 29, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.6);
      drawCapSymbol(ctx, f.sym, f.crest);
    },

    gopal(ctx) {
      // Broader cheerful shoulders: green shirt + yellow short sleeves + brown pocket vest
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath(); ctx.moveTo(-36, 48); ctx.quadraticCurveTo(-30, 18, 0, 18); ctx.quadraticCurveTo(30, 18, 36, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#2f9e44';
      ctx.beginPath(); ctx.moveTo(-24, 48); ctx.lineTo(-22, 18); ctx.lineTo(22, 18); ctx.lineTo(24, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.6);
      ctx.fillStyle = '#a07246'; // Brown utility vest!
      ctx.fillRect(-20, 20, 14, 28); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-20, 20, 14, 28);
      ctx.fillRect(6, 20, 14, 28); ctx.strokeRect(6, 20, 14, 28);
      // Red pockets accent
      ctx.fillStyle = '#c92a2a'; ctx.beginPath(); ctx.arc(-13, 35, 3, 0, Math.PI * 2); ctx.arc(13, 35, 3, 0, Math.PI * 2); ctx.fill();

      // Rounder friendly ears + warmer brown chubby face!
      ctx.fillStyle = '#b97b4f';
      ctx.beginPath(); ctx.ellipse(-26, 0, 6, 8, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);
      ctx.beginPath(); ctx.ellipse(26, 0, 6, 8, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);

      ctx.fillStyle = '#c9885b';
      ctx.beginPath(); ctx.ellipse(0, 1, 25, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#a3663d'; ctx.beginPath(); ctx.ellipse(20, 8, 16, 24, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ink(ctx, 3);

      // Backward red cap (brim sticking behind left!)
      ctx.fillStyle = '#b8292f';
      ctx.beginPath(); ctx.ellipse(-20, -13, 14, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.6);
      ctx.fillStyle = '#d6333a';
      ctx.beginPath(); ctx.arc(0, -11, 24.5, Math.PI * 1.0, Math.PI * 0); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(0, -35, 3.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.8);

      // Thick friendly brows, round cheerful eyes, huge Gopal grin!
      ctx.strokeStyle = '#241710'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, -9); ctx.quadraticCurveTo(-10, -13, -5, -9); ctx.moveTo(5, -9); ctx.quadraticCurveTo(10, -13, 16, -9); ctx.stroke();
      drawEye(ctx, -10, -1, 5.8, 5.8, '#3b2416');
      drawEye(ctx, 10, -1, 5.8, 5.8, '#3b2416');
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-12, 10); ctx.quadraticCurveTo(0, 21, 12, 10); ctx.quadraticCurveTo(0, 13, -12, 10); ctx.closePath(); ctx.fill(); ink(ctx, 2.4);
    },

    yaya(ctx) {
      // Pink tunic shoulders + yellow belt/collar trim
      ctx.fillStyle = '#f25ca2';
      ctx.beginPath(); ctx.moveTo(-29, 48); ctx.quadraticCurveTo(-24, 18, 0, 18); ctx.quadraticCurveTo(24, 18, 29, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(-20, 34, 40, 6); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-20, 34, 40, 6);

      // Layered PINK HIJAB wrapping warmly around face
      ctx.fillStyle = '#ff7eb6';
      ctx.beginPath(); ctx.ellipse(0, -1, 29, 28, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ff5c9e';
      ctx.beginPath(); ctx.moveTo(-27, 10); ctx.quadraticCurveTo(0, 35, 27, 10); ctx.lineTo(22, 26); ctx.quadraticCurveTo(0, 36, -22, 26); ctx.closePath(); ctx.fill(); ink(ctx, 2.4);

      // Soft fair face inside hijab opening
      ctx.fillStyle = '#fce0cc';
      ctx.beginPath(); ctx.ellipse(0, 0, 19.5, 20, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);

      // Sweet kind brown eyes with gentle lashes + rosy cheeks!
      ctx.fillStyle = 'rgba(255,105,155,0.35)';
      ctx.beginPath(); ctx.ellipse(-12, 8, 4, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(12, 8, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      drawEye(ctx, -8, 1, 5.8, 6.2, '#6b3e26');
      drawEye(ctx, 8, 1, 5.8, 6.2, '#6b3e26');
      ctx.strokeStyle = '#c2255c'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 12); ctx.quadraticCurveTo(0, 17, 6, 12); ctx.stroke();

      // White/yellow FLOWER CLIP on hijab side!
      ctx.save(); ctx.translate(-19, -8); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 * i) / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();

      // Explorer pink brim hat + YELLOW GOGGLES on forehead!
      ctx.fillStyle = '#d64579';
      ctx.beginPath(); ctx.arc(0, -18, 24, Math.PI * 1.0, Math.PI * 0); ctx.closePath(); ctx.fill(); ink(ctx, 2.8);
      ctx.beginPath(); ctx.ellipse(0, -17, 30, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.6);
      // Yellow goggle frames + shiny cyan lenses
      ctx.fillStyle = '#ffd43b'; rRect(ctx, -17, -29, 15, 11, 4); ctx.fill(); ink(ctx, 2.2);
      rRect(ctx, 2, -29, 15, 11, 4); ctx.fill(); ink(ctx, 2.2);
      ctx.fillStyle = '#72efdd'; rRect(ctx, -14, -26.5, 9, 6, 2); ctx.fill(); rRect(ctx, 5, -26.5, 9, 6, 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-13, -25.5, 3, 2); ctx.fillRect(6, -25.5, 3, 2);
    },

    ying(ctx) {
      // Yellow overalls + light-blue sleeves + dark grey tactical vest!
      ctx.fillStyle = '#4cc9f0';
      ctx.beginPath(); ctx.moveTo(-30, 48); ctx.quadraticCurveTo(-24, 18, 0, 18); ctx.quadraticCurveTo(24, 18, 30, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath(); ctx.moveTo(-19, 48); ctx.lineTo(-16, 18); ctx.lineTo(16, 18); ctx.lineTo(19, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.6);
      ctx.fillStyle = '#495057';
      ctx.fillRect(-14, 21, 9, 26); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-14, 21, 9, 26);
      ctx.fillRect(5, 21, 9, 26); ctx.strokeRect(5, 21, 9, 26);

      // Shoulder-length dark-blue PIGTAILS + YELLOW HAIR BANDS!
      ctx.fillStyle = '#1f253d';
      ctx.beginPath(); ctx.ellipse(-28, 2, 9, 14, 0.4, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.6);
      ctx.beginPath(); ctx.ellipse(28, 2, 9, 14, -0.4, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.6);
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath(); ctx.arc(-22, -8, 4.5, 0, Math.PI * 2); ctx.arc(22, -8, 4.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);

      // Fair face + dark blue hair cap
      ctx.fillStyle = '#fce3cf';
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 21, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.8);
      ctx.fillStyle = '#1f253d';
      ctx.beginPath(); ctx.arc(0, -8, 23.5, Math.PI * 0.96, Math.PI * 0.04); ctx.lineTo(14, -4); ctx.lineTo(4, -13); ctx.lineTo(-5, -4); ctx.lineTo(-14, -11); ctx.closePath(); ctx.fill(); ink(ctx, 2.8);
      // Cyan-yellow headband & side bow!
      ctx.strokeStyle = '#38d6ff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -6, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.ellipse(19, -20, 8, 4.5, -0.5, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);

      // Grayish-blue eyes + BIG ICONIC ROUND BLUE GLASSES!
      drawEye(ctx, -9, 2, 5.5, 6, '#4c79a6');
      drawEye(ctx, 9, 2, 5.5, 6, '#4c79a6');
      ctx.strokeStyle = '#1d6fa5'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-9, 2, 8.8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 2, 8.8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.5, 2); ctx.lineTo(0.5, 2); ctx.stroke();
      // Energetic happy smile
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-6, 13); ctx.quadraticCurveTo(0, 18, 6, 13); ctx.stroke();
    },

    fang(ctx) {
      // Sleeveless CRIMSON-MAGENTA & INDIGO high-collared Galaxy coat!
      ctx.fillStyle = '#a61e3a';
      ctx.beginPath(); ctx.moveTo(-31, 48); ctx.lineTo(-26, 12); ctx.lineTo(-8, 22); ctx.lineTo(8, 22); ctx.lineTo(26, 12); ctx.lineTo(31, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#1c1d30';
      ctx.beginPath(); ctx.moveTo(-12, 48); ctx.lineTo(-10, 20); ctx.lineTo(10, 20); ctx.lineTo(12, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.4);

      // Face (cool slender jaw)
      ctx.fillStyle = '#f2dbd0';
      ctx.beginPath(); ctx.moveTo(-21, -8); ctx.quadraticCurveTo(-21, 18, 0, 24); ctx.quadraticCurveTo(21, 18, 21, -8); ctx.quadraticCurveTo(0, -24, -21, -8); ctx.closePath(); ctx.fill(); ink(ctx, 3);

      // White tech EARPIECE communicator!
      ctx.fillStyle = '#f8f9fa'; rRect(ctx, -27, -7, 8, 16, 3); ctx.fill(); ink(ctx, 2.2);
      ctx.fillStyle = '#ff3b52'; ctx.beginPath(); ctx.arc(-23, -1, 1.8, 0, Math.PI * 2); ctx.fill();

      // ICONIC SPIKY PLUM-PURPLE HAIR!
      ctx.fillStyle = '#3b1e70';
      ctx.beginPath();
      ctx.moveTo(-24, -5); ctx.lineTo(-32, -16); ctx.lineTo(-20, -18); ctx.lineTo(-22, -34);
      ctx.lineTo(-9, -24); ctx.lineTo(0, -40); ctx.lineTo(8, -25); ctx.lineTo(20, -36);
      ctx.lineTo(19, -19); ctx.lineTo(31, -16); ctx.lineTo(23, -4);
      ctx.lineTo(14, -12); ctx.lineTo(6, -3); ctx.lineTo(-1, -13); ctx.lineTo(-9, -4); ctx.lineTo(-16, -12);
      ctx.closePath(); ctx.fill(); ink(ctx, 2.8);

      // Sharp RED EYES visible behind sleek translucent CYAN VISOR!
      drawEye(ctx, -9, 2, 5.2, 4.8, '#e63946', true);
      drawEye(ctx, 9, 2, 5.2, 4.8, '#e63946', true);
      ctx.fillStyle = 'rgba(56, 214, 255, 0.36)'; ctx.strokeStyle = '#38d6ff'; ctx.lineWidth = 2.4;
      rRect(ctx, -19, -4.5, 38, 12.5, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-14, -2.5, 10, 2.5);
      // Cool slight smirk
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-5, 14); ctx.quadraticCurveTo(2, 16, 8, 12); ctx.stroke();
    },

    adudu(ctx) {
      // Tiny purple saucer PROBE peeking behind Adu Du's right shoulder!
      ctx.save(); ctx.translate(25, 12); ctx.scale(0.62, 0.62);
      ctx.fillStyle = '#5f46a8'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ff8800';
      ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-3, -1); ctx.lineTo(-14, 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14, -5); ctx.lineTo(3, -1); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e9ecef'; ctx.fillRect(-13, 5, 26, 5); ink(ctx, 1.8);
      ctx.restore();

      // Adu Du body (dark purple/red commander vest)
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath(); ctx.moveTo(-24, 48); ctx.lineTo(-18, 22); ctx.lineTo(18, 22); ctx.lineTo(24, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(-16, 28, 32, 5);

      // Two TALL GREEN ANTENNAE!
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-18, -42); ctx.moveTo(12, -22); ctx.lineTo(16, -42); ctx.stroke();
      ctx.strokeStyle = '#52d147'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(-18, -42); ctx.moveTo(12, -22); ctx.lineTo(16, -42); ctx.stroke();

      // ICONIC FLAT-TOPPED GREEN CUBE HEAD (Kubulus Alien!)
      ctx.fillStyle = '#52d147';
      rRect(ctx, -28, -24, 52, 46, 5); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#339c2b'; ctx.fillRect(10, -24, 18, 48); ctx.restore();
      ink(ctx, 3.2);

      // Brown eyes + angry mischievous brows + cheeky Adu Du grin
      drawEye(ctx, -13, -4, 5.5, 5.5, '#6b3e26');
      drawEye(ctx, 9, -4, 5.5, 5.5, '#6b3e26');
      ctx.strokeStyle = '#184214'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-21, -14); ctx.lineTo(-6, -10); ctx.moveTo(16, -14); ctx.lineTo(2, -10); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-14, 11); ctx.quadraticCurveTo(-2, 16, 10, 9); ctx.stroke();
    },

    kaizo(ctx) {
      // Flowing navy-light blue trench coat + amber trim + white shoulder guards!
      ctx.fillStyle = '#1d3557';
      ctx.beginPath(); ctx.moveTo(-34, 48); ctx.lineTo(-27, 15); ctx.lineTo(27, 15); ctx.lineTo(34, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#4895ef';
      ctx.beginPath(); ctx.moveTo(-24, 48); ctx.lineTo(-18, 17); ctx.lineTo(18, 17); ctx.lineTo(24, 48); ctx.closePath(); ctx.fill(); ink(ctx, 2.4);
      ctx.fillStyle = '#f8f9fa'; // White shoulder guards
      ctx.beginPath(); ctx.ellipse(-26, 22, 10, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.2);
      ctx.beginPath(); ctx.ellipse(26, 22, 10, 6, 0.35, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.2);
      ctx.strokeStyle = '#ffba08'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(-10, 48); ctx.moveTo(10, 20); ctx.lineTo(10, 48); ctx.stroke();

      // Strong jawline face
      ctx.fillStyle = '#f2dbd0';
      ctx.beginPath(); ctx.moveTo(-21, -8); ctx.quadraticCurveTo(-21, 18, 0, 25); ctx.quadraticCurveTo(21, 18, 21, -8); ctx.closePath(); ctx.fill(); ink(ctx, 3);

      // Tall dramatic DARK PURPLE spiky hair!
      ctx.fillStyle = '#2d184d';
      ctx.beginPath();
      ctx.moveTo(-24, -6); ctx.lineTo(-32, -22); ctx.lineTo(-18, -24); ctx.lineTo(-16, -40);
      ctx.lineTo(-4, -27); ctx.lineTo(5, -42); ctx.lineTo(14, -26); ctx.lineTo(25, -36);
      ctx.lineTo(24, -18); ctx.lineTo(31, -12); ctx.lineTo(22, -4); ctx.closePath(); ctx.fill(); ink(ctx, 2.8);

      // Iconic GREY/BLACK HELMET-MASK with GLOWING CRIMSON VISOR SLIT!
      ctx.fillStyle = '#343a40';
      rRect(ctx, -23, -12, 46, 18, 6); ctx.fill(); ink(ctx, 2.8);
      ctx.fillStyle = '#ff2e4c';
      rRect(ctx, -18, -6.5, 36, 7.5, 3); ctx.fill();
      ctx.fillStyle = '#ffd6dc'; ctx.fillRect(-13, -4.5, 16, 2.6);
      // Serious stoic mouth
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, 15); ctx.lineTo(6, 15); ctx.stroke();
    },

    sai(ctx) {
      // Twin sister SHIELDA peeking right beside him (green hood, gold diadem, eagle shield!)
      ctx.save(); ctx.translate(18, 4); ctx.scale(0.76, 0.76);
      ctx.fillStyle = '#1b5e20'; ctx.beginPath(); ctx.ellipse(0, -4, 23, 27, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#f2c9a5'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 17, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.2);
      // Gold forehead diadem w/ yellow gem!
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(0, -8); ctx.lineTo(12, -14); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
      // Eyeshadow (violet/green) + eyes + 3 dots!
      ctx.fillStyle = '#7048e8'; ctx.fillRect(-10, -4, 7, 3); ctx.fillRect(3, -4, 7, 3);
      drawEye(ctx, -6, 1, 4.2, 4.5, '#2b2d42'); drawEye(ctx, 6, 1, 4.2, 4.5, '#2b2d42');
      ctx.fillStyle = '#222';
      for (const bx of [-7, -5, -3, 3, 5, 7]) { ctx.beginPath(); ctx.arc(bx, 7.5, 0.9, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#d4a017'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(14, 20, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // SAI (Foreground — green/red/yellow/black ninja armor!)
      ctx.save(); ctx.translate(-10, 4); ctx.scale(0.86, 0.86);
      ctx.fillStyle = '#2b8a3e';
      ctx.beginPath(); ctx.moveTo(-24, 48); ctx.lineTo(-20, 20); ctx.lineTo(20, 20); ctx.lineTo(24, 48); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#c92a2a'; ctx.fillRect(-18, 30, 36, 7);
      ctx.fillStyle = '#f2c9a5'; ctx.beginPath(); ctx.ellipse(0, 0, 19, 20, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.8);
      drawEye(ctx, -7, 2, 4.8, 5, '#2b2d42'); drawEye(ctx, 7, 2, 4.8, 5, '#2b2d42');
      // 3 signature birthmark dots beneath eyes!
      ctx.fillStyle = '#222';
      for (const bx of [-9, -6.5, -4, 4, 6.5, 9]) { ctx.beginPath(); ctx.arc(bx, 9.5, 1.0, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-5, 14); ctx.lineTo(5, 14); ctx.stroke();
      // Iconic GREEN/GOLD/RED CONICAL SHIELD HAT!
      ctx.fillStyle = '#2b8a3e';
      ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(0, -34); ctx.lineTo(36, -6); ctx.quadraticCurveTo(0, -1, -36, -6); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(0, -34); ctx.lineTo(14, -22); ctx.closePath(); ctx.fill(); ink(ctx, 2);
      ctx.restore();
    }
  };

  /* =========================================================
     ALL 10 ANTAGONISTS / BOSSES (Official Wiki Details!)
     ========================================================= */
  const DRAW_BOSS = {
    probe(ctx, r) {
      ctx.fillStyle = '#5f46a8'; ctx.beginPath(); ctx.ellipse(0, -2, r * 1.15, r * 0.68, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3.2);
      ctx.fillStyle = '#7950f2'; ctx.beginPath(); ctx.arc(0, -14, r * 0.52, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 2.5);
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(-r * 0.62, r * 0.22, r * 1.24, r * 0.22); ink(ctx, 2);
      // Glowing orange triangular eyes!
      ctx.fillStyle = '#ff7b00';
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.22); ctx.lineTo(-r * 0.14, -r * 0.02); ctx.lineTo(-r * 0.55, r * 0.06); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
      ctx.beginPath(); ctx.moveTo(r * 0.6, -r * 0.22); ctx.lineTo(r * 0.14, -r * 0.02); ctx.lineTo(r * 0.55, r * 0.06); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
      // Toothy zigzag grin!
      ctx.fillStyle = '#e9ecef'; rRect(ctx, -r * 0.58, r * 0.08, r * 1.16, r * 0.22, 3); ctx.fill(); ink(ctx, 1.8);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      for (let x = -r * 0.42; x < r * 0.45; x += r * 0.18) { ctx.beginPath(); ctx.moveTo(x, r * 0.08); ctx.lineTo(x + r * 0.09, r * 0.30); ctx.stroke(); }
    },
    adudu(ctx, r) { ctx.save(); ctx.scale(r / 28, r / 28); DRAW_HERO.adudu(ctx); ctx.restore(); },
    ejojo(ctx, r) {
      // Tall antennae
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.85); ctx.lineTo(-r * 0.6, -r * 1.25); ctx.moveTo(r * 0.45, -r * 0.85); ctx.lineTo(r * 0.6, -r * 1.25); ctx.stroke();
      ctx.strokeStyle = '#12b886'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.85); ctx.lineTo(-r * 0.6, -r * 1.25); ctx.moveTo(r * 0.45, -r * 0.85); ctx.lineTo(r * 0.6, -r * 1.25); ctx.stroke();
      // Teal cube head!
      ctx.fillStyle = '#12b886'; rRect(ctx, -r * 0.88, -r * 0.86, r * 1.76, r * 1.62, 6); ctx.fill(); ink(ctx, 3.2);
      // Red scar straight down across eye!
      ctx.strokeStyle = '#c92a2a'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(r * 0.34, -r * 0.68); ctx.lineTo(r * 0.34, r * 0.42); ctx.stroke();
      drawEye(ctx, -r * 0.34, -r * 0.14, r * 0.18, r * 0.16, '#c92a2a');
      drawEye(ctx, r * 0.34, -r * 0.14, r * 0.18, r * 0.16, '#c92a2a');
      ctx.strokeStyle = '#095c44'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.38); ctx.lineTo(-r * 0.12, -r * 0.24); ctx.moveTo(r * 0.62, -r * 0.38); ctx.lineTo(r * 0.12, -r * 0.24); ctx.stroke();
      ctx.fillStyle = '#fff'; rRect(ctx, -r * 0.36, r * 0.26, r * 0.72, r * 0.16, 3); ctx.fill(); ink(ctx, 1.8);
    },
    separo(ctx, r) {
      // Pirate horned hat
      ctx.fillStyle = '#8b1e24'; ctx.beginPath(); ctx.moveTo(-r * 1.05, -r * 0.25); ctx.quadraticCurveTo(0, -r * 1.25, r * 1.05, -r * 0.25); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(0, -r * 0.68, r * 0.22, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.8);
      // Blue cyborg face
      ctx.fillStyle = '#2d84a6'; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      drawEye(ctx, -r * 0.3, -r * 0.14, r * 0.16, r * 0.16, '#ffe066');
      // Golden monocle prosthetic eye!
      ctx.fillStyle = '#495057'; ctx.beginPath(); ctx.arc(r * 0.32, -r * 0.14, r * 0.26, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.5, '#ffd43b');
      ctx.fillStyle = '#ff3b52'; ctx.beginPath(); ctx.arc(r * 0.32, -r * 0.14, r * 0.1, 0, Math.PI * 2); ctx.fill();
      // White handlebar mustache!
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath(); ctx.ellipse(-r * 0.28, r * 0.26, r * 0.38, r * 0.16, -0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);
      ctx.beginPath(); ctx.ellipse(r * 0.28, r * 0.26, r * 0.38, r * 0.16, 0.2, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2);
    },
    jugglenaut(ctx, r) {
      // Blue-purple jester side tufts + gold helmet hood
      ctx.fillStyle = '#364fc7'; ctx.beginPath(); ctx.arc(-r * 0.85, -r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.arc(r * 0.85, -r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.8);
      ctx.fillStyle = '#6741d9'; ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.88, Math.PI * 0.9, Math.PI * 0.1); ctx.closePath(); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#f5cfa0'; ctx.beginPath(); ctx.arc(0, r * 0.04, r * 0.78, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      ctx.fillStyle = '#364fc7'; ctx.fillRect(-r * 0.56, -r * 0.3, r * 0.4, r * 0.14); ctx.fillRect(r * 0.16, -r * 0.3, r * 0.4, r * 0.14);
      // Giant glowing RED NoseBot!
      ctx.fillStyle = '#ff2e4c'; ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.26, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2.4);
      ctx.fillStyle = '#ffd6dc'; ctx.beginPath(); ctx.arc(-r * 0.08, -r * 0.02, r * 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; rRect(ctx, -r * 0.46, r * 0.36, r * 0.92, r * 0.2, 4); ctx.fill(); ink(ctx, 2);
    },
    borara(ctx, r) {
      ctx.strokeStyle = '#c94a55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.8); ctx.lineTo(-r * 0.55, -r * 1.2); ctx.moveTo(r * 0.4, -r * 0.8); ctx.lineTo(r * 0.55, -r * 1.2); ctx.stroke();
      // Broad pink-red square-jawed head!
      ctx.fillStyle = '#d65c66'; rRect(ctx, -r * 0.84, -r * 0.88, r * 1.68, r * 1.76, 12); ctx.fill(); ink(ctx, 3.2);
      drawEye(ctx, -r * 0.34, -r * 0.28, r * 0.16, r * 0.14, '#ffe066');
      drawEye(ctx, r * 0.34, -r * 0.28, r * 0.16, r * 0.14, '#ffe066');
      // Wide menacing clenched-teeth grin
      ctx.fillStyle = '#f8f9fa'; rRect(ctx, -r * 0.56, r * 0.12, r * 1.12, r * 0.28, 5); ctx.fill(); ink(ctx, 2.2);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      for (let x = -r * 0.38; x <= r * 0.38; x += r * 0.2) { ctx.beginPath(); ctx.moveTo(x, r * 0.12); ctx.lineTo(x, r * 0.4); ctx.stroke(); }
    },
    reramos(ctx, r) {
      // Spiky insectoid crown + red crest
      ctx.fillStyle = '#3b4a99'; ctx.beginPath(); ctx.moveTo(0, -r * 1.18); ctx.lineTo(r * 0.9, -r * 0.1); ctx.lineTo(0, r * 0.95); ctx.lineTo(-r * 0.9, -r * 0.1); ctx.closePath(); ctx.fill(); ink(ctx, 3.2);
      ctx.fillStyle = '#ff2e4c'; ctx.beginPath(); ctx.moveTo(0, -r * 0.92); ctx.lineTo(r * 0.22, -r * 0.56); ctx.lineTo(0, -r * 0.38); ctx.lineTo(-r * 0.22, -r * 0.56); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
      // FOUR glowing red insect eyes!
      ctx.fillStyle = '#ff2e4c';
      for (const [ex, ey, er] of [[-0.36, -0.1, 0.15], [0.36, -0.1, 0.15], [-0.2, -0.34, 0.1], [0.2, -0.34, 0.1]]) {
        ctx.beginPath(); ctx.arc(ex * r, ey * r, er * r, 0, Math.PI * 2); ctx.fill(); ink(ctx, 1.5);
      }
      // Sharp pincers / mandibles!
      ctx.fillStyle = '#c2c8e8';
      ctx.beginPath(); ctx.moveTo(-r * 0.65, r * 0.22); ctx.quadraticCurveTo(-r * 0.42, r * 0.92, -r * 0.1, r * 0.62); ctx.closePath(); ctx.fill(); ink(ctx, 2.2);
      ctx.beginPath(); ctx.moveTo(r * 0.65, r * 0.22); ctx.quadraticCurveTo(r * 0.42, r * 0.92, r * 0.1, r * 0.62); ctx.closePath(); ctx.fill(); ink(ctx, 2.2);
    },
    vargoba(ctx, r) {
      // Crimson-and-gold pirate captain hat!
      ctx.fillStyle = '#8b1628'; ctx.beginPath(); ctx.moveTo(-r * 1.12, -r * 0.22); ctx.quadraticCurveTo(0, -r * 1.28, r * 1.12, -r * 0.22); ctx.closePath(); ctx.fill(); ink(ctx, 3.2);
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(-r * 0.92, -r * 0.34, r * 1.84, r * 0.14);
      // Reddish-skinned hulking face
      ctx.fillStyle = '#c43e3b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      drawEye(ctx, -r * 0.3, -r * 0.14, r * 0.16, r * 0.15, '#ffe066');
      drawEye(ctx, r * 0.3, -r * 0.14, r * 0.16, r * 0.15, '#ffe066');
      // Thick black beard + 2 sharp white lower tusks!
      ctx.fillStyle = '#18181f'; ctx.beginPath(); ctx.arc(0, r * 0.28, r * 0.62, 0, Math.PI); ctx.fill(); ink(ctx, 2.6);
      ctx.fillStyle = '#f8f9fa';
      ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.22); ctx.lineTo(-r * 0.56, r * 0.72); ctx.lineTo(-r * 0.26, r * 0.28); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
      ctx.beginPath(); ctx.moveTo(r * 0.42, r * 0.22); ctx.lineTo(r * 0.56, r * 0.72); ctx.lineTo(r * 0.26, r * 0.28); ctx.closePath(); ctx.fill(); ink(ctx, 1.8);
    },
    kirana(ctx, r) {
      // Flowing vibrant RED wavy Maiko hair behind
      ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.ellipse(0, -r * 0.05, r * 1.05, r * 1.02, 0, 0, Math.PI * 2); ctx.fill(); ink(ctx, 3);
      // Gold & red Guan royal hair ornament!
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.85); ctx.lineTo(0, -r * 1.24); ctx.lineTo(r * 0.5, -r * 0.85); ctx.closePath(); ctx.fill(); ink(ctx, 2.2);
      // Regal fair face
      ctx.fillStyle = '#e5f5e5'; ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.3); ctx.quadraticCurveTo(-r * 0.62, r * 0.62, 0, r * 0.78); ctx.quadraticCurveTo(r * 0.62, r * 0.62, r * 0.62, -r * 0.3); ctx.closePath(); ctx.fill(); ink(ctx, 2.8);
      // Red visor antennas beside ears!
      ctx.strokeStyle = '#ff2e4c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.14); ctx.lineTo(-r * 1.12, -r * 0.62); ctx.moveTo(r * 0.6, -r * 0.14); ctx.lineTo(r * 1.12, -r * 0.62); ctx.stroke();
      // Bright RED eyes + triangular red cheekbone markings!
      drawEye(ctx, -r * 0.28, -r * 0.08, r * 0.16, r * 0.15, '#ff1e35');
      drawEye(ctx, r * 0.28, -r * 0.08, r * 0.16, r * 0.15, '#ff1e35');
      ctx.fillStyle = '#e03131';
      ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.16); ctx.lineTo(-r * 0.26, r * 0.16); ctx.lineTo(-r * 0.34, r * 0.32); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.42, r * 0.16); ctx.lineTo(r * 0.26, r * 0.16); ctx.lineTo(r * 0.34, r * 0.32); ctx.closePath(); ctx.fill();
    },
    retakka(ctx, r) {
      // Messy upward LIGHT-BLUE & WHITE streaked hair!
      ctx.fillStyle = '#b9f2ff';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, -r * 0.1); ctx.lineTo(-r * 1.05, -r * 0.82); ctx.lineTo(-r * 0.45, -r * 0.65);
      ctx.lineTo(0, -r * 1.24); ctx.lineTo(r * 0.48, -r * 0.68); ctx.lineTo(r * 1.05, -r * 0.85); ctx.lineTo(r * 0.85, -r * 0.1);
      ctx.closePath(); ctx.fill(); ink(ctx, 3);
      // Cracked crimson armor shoulders + BLUE chest emblem
      ctx.fillStyle = '#7a1628'; ctx.beginPath(); ctx.ellipse(0, r * 0.72, r * 0.88, r * 0.38, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ink(ctx, 2.5);
      ctx.fillStyle = '#38d6ff'; ctx.beginPath(); ctx.arc(0, r * 0.64, r * 0.16, 0, Math.PI * 2); ctx.fill();
      // Pale lilac muscular alien head
      ctx.fillStyle = '#b8a9c9'; ctx.beginPath(); ctx.moveTo(-r * 0.74, -r * 0.36); ctx.quadraticCurveTo(-r * 0.74, r * 0.56, 0, r * 0.74); ctx.quadraticCurveTo(r * 0.74, r * 0.56, r * 0.74, -r * 0.36); ctx.closePath(); ctx.fill(); ink(ctx, 3.2);
      // Glowing CYAN eyes + cruel smirk
      drawEye(ctx, -r * 0.32, -r * 0.08, r * 0.18, r * 0.16, '#38d6ff');
      drawEye(ctx, r * 0.32, -r * 0.08, r * 0.18, r * 0.16, '#38d6ff');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-r * 0.32, r * 0.32); ctx.quadraticCurveTo(0, r * 0.44, r * 0.34, r * 0.24); ctx.stroke();
    }
  };

  /* =========================================================
     PUBLIC API
     ========================================================= */
  function drawPortrait(ctx, charId, x, y, size, opts = {}) {
    const key = String(charId || 'boboiboy').toLowerCase();
    const cached = spriteCache.get(key);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      ctx.drawImage(cached, x, y, size, size); return;
    }
    ctx.save();
    ctx.translate(x + size / 2, y + size * 0.54);
    const sc = size / 100;
    ctx.scale(sc, sc);
    if (opts.lean) ctx.rotate(opts.lean * 0.14);
    if (opts.hitFlash) ctx.filter = 'brightness(2.2)';
    const fn = DRAW_HERO[key] || DRAW_HERO.boboiboy;
    fn(ctx, opts);
    ctx.restore();
  }

  function drawHero(ctx, charId, x, y, opts = {}) {
    const radius = opts.radius || 26;
    const vx = opts.vx || 0, vy = opts.vy || 0, speed = Math.hypot(vx, vy);
    const lean = Math.max(-1, Math.min(1, vx / 260));
    const bob = speed > 10 ? Math.abs(Math.sin((opts.time || 0) * 12)) * 3.5 : Math.sin((opts.time || 0) * 3) * 1.4;

    ctx.save();
    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(x, y + radius * 0.85, radius * 0.78, radius * 0.25, 0, 0, Math.PI * 2); ctx.fill();

    // Action speed-lines when moving
    if (speed > 45) {
      const ang = Math.atan2(vy, vx) + Math.PI;
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.45)'; ctx.lineWidth = 2;
      for (const off of [-0.32, 0, 0.32]) {
        const a = ang + off;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * radius * 0.9, y + Math.sin(a) * radius * 0.9);
        ctx.lineTo(x + Math.cos(a) * radius * 1.7, y + Math.sin(a) * radius * 1.7);
        ctx.stroke();
      }
    }
    drawPortrait(ctx, charId, x - radius, y - radius - bob, radius * 2, { ...opts, lean });
    ctx.restore();
  }

  function drawBoss(ctx, e) {
    const fn = DRAW_BOSS[e.bossId] || DRAW_BOSS.retakka;
    const sq = 1 + (e.squash || 0) * 0.38;
    ctx.save();
    ctx.translate(e.x, e.y + Math.sin(e.wobble || 0) * 2.5);
    ctx.scale(sq, 2 - sq);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath(); ctx.ellipse(0, e.r * 0.92, e.r * 0.95, e.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.4)';
    fn(ctx, e.r);
    ctx.restore();
  }

  return { setSprite, drawPortrait, drawHero, drawBoss };
})();