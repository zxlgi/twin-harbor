// Paints the harbour picture. The same painter draws both panels; when it
// draws the right-hand panel it applies the level's active differences, so
// the two pictures differ exactly where levels.js says they do.

import { SCENE_W, SCENE_H } from './levels.js';
import { PALETTES } from './palette.js';

// Small deterministic random so both panels share identical stars and waves.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function paintHarbour(ctx, { paletteName, clutter, altered }) {
  const P = PALETTES[paletteName];
  const rnd = seeded(20261215);
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(1, P.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  paintStars(ctx, rnd, P, clutter, altered);
  paintMoon(ctx, altered);
  paintClouds(ctx, P);
  paintGulls(ctx, altered);
  paintHills(ctx, P);
  paintLighthouse(ctx, P, altered);
  paintTown(ctx, P, altered);
  paintClockTower(ctx, P, altered);
  paintLanternStrings(ctx, P, clutter, altered);
  paintSea(ctx, rnd, P, altered);
  paintBoats(ctx, P, altered);
  paintDock(ctx, P, altered);
  paintMarketStall(ctx, P, altered);
  paintCat(ctx, altered);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function paintStars(ctx, rnd, P, clutter, altered) {
  const count = 90 + clutter * 70;
  for (let i = 0; i < count; i++) {
    const x = rnd() * SCENE_W;
    const y = rnd() * 330;
    const r = 1 + rnd() * 2.2;
    ctx.globalAlpha = P.starAlpha * (0.35 + rnd() * 0.65);
    circle(ctx, x, y, r, '#fff6d8');
  }
  ctx.globalAlpha = 1;
  // The one bright star that can go out.
  if (!altered('star')) {
    ctx.save();
    ctx.translate(612, 84);
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? 17 : 6;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function paintMoon(ctx, altered) {
  circle(ctx, 848, 108, 62, 'rgba(255,233,163,0.18)');
  circle(ctx, 848, 108, 46, '#f7e3ac');
  circle(ctx, 832, 94, 8, '#ecd49a');
  circle(ctx, 862, 124, 6, '#ecd49a');
  circle(ctx, 856, 88, 5, '#ecd49a');
  if (altered('moon')) {
    // A bite taken out of the moon: repaint sky over its left side.
    const g = ctx.createLinearGradient(0, 40, 0, 180);
    g.addColorStop(0, '#2a3464');
    g.addColorStop(1, '#5b4a7d');
    circle(ctx, 822, 96, 40, g);
  }
}

function paintClouds(ctx, P) {
  ctx.fillStyle = 'rgba(255,214,190,0.35)';
  const cloud = (x, y, s) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 90 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 55 * s, y + 6 * s, 65 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 60 * s, y + 8 * s, 55 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(250, 120, 1);
  cloud(700, 190, 0.8);
  cloud(120, 230, 0.65);
  void P;
}

function gull(ctx, x, y, s, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, y);
  ctx.quadraticCurveTo(x - 8 * s, y - 13 * s, x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 13 * s, x + 22 * s, y);
  ctx.stroke();
}

function paintGulls(ctx, altered) {
  gull(ctx, 430, 128, 0.9, 'rgba(240,240,255,0.85)');
  gull(ctx, 585, 205, 0.7, 'rgba(240,240,255,0.7)');
  gull(ctx, 330, 190, 0.6, 'rgba(240,240,255,0.6)');
  if (!altered('gull')) gull(ctx, 512, 158, 1.15, 'rgba(255,255,255,0.95)');
}

function paintHills(ctx, P) {
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(220, 360, 470, 445);
  ctx.quadraticCurveTo(720, 360, 1000, 450);
  ctx.lineTo(1000, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 440, 620, 505);
  ctx.quadraticCurveTo(850, 465, 1000, 510);
  ctx.lineTo(1000, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
}

function paintLighthouse(ctx, P, altered) {
  // Rocks
  ctx.fillStyle = P.rock;
  ctx.beginPath();
  ctx.moveTo(40, 560);
  ctx.lineTo(90, 505);
  ctx.lineTo(150, 490);
  ctx.lineTo(225, 525);
  ctx.lineTo(245, 560);
  ctx.closePath();
  ctx.fill();
  // Beam
  const beam = ctx.createLinearGradient(148, 268, 520, 210);
  beam.addColorStop(0, 'rgba(255,236,170,0.5)');
  beam.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(160, 252);
  ctx.lineTo(540, 185);
  ctx.lineTo(540, 265);
  ctx.lineTo(160, 288);
  ctx.closePath();
  ctx.fill();
  // Tower with bands (the bands are one of the differences)
  const band = altered('lighthouse') ? '#2e8b8b' : '#c74b50';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(112, 505);
  ctx.lineTo(126, 300);
  ctx.lineTo(172, 300);
  ctx.lineTo(186, 505);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(105, 295, 90, 215);
  ctx.fillStyle = band;
  ctx.fillRect(105, 330, 90, 42);
  ctx.fillRect(105, 414, 90, 42);
  ctx.fillRect(105, 482, 90, 30);
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,25,50,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(112, 505);
  ctx.lineTo(126, 300);
  ctx.lineTo(172, 300);
  ctx.lineTo(186, 505);
  ctx.stroke();
  // Lamp room
  ctx.fillStyle = '#2c2c44';
  ctx.fillRect(122, 262, 54, 40);
  circle(ctx, 149, 282, 15, '#ffe9a3');
  ctx.beginPath();
  ctx.moveTo(114, 264);
  ctx.lineTo(149, 228);
  ctx.lineTo(184, 264);
  ctx.closePath();
  ctx.fillStyle = '#8c4a56';
  ctx.fill();
  // Door and window
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(138, 462, 22, 42);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(141, 388, 16, 20);
}

function house(ctx, P, x, y, w, h, roofColour, litWindows) {
  ctx.fillStyle = P.wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.wallShade;
  ctx.fillRect(x + w - 14, y, 14, h);
  ctx.fillStyle = roofColour;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4);
  ctx.lineTo(x + w / 2, y - h * 0.52);
  ctx.lineTo(x + w + 12, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(x + w / 2 - 13, y + h - 48, 26, 48);
  litWindows.forEach(([wx, wy, lit]) => {
    ctx.fillStyle = lit ? '#ffd98a' : '#33355c';
    ctx.fillRect(x + wx, y + wy, 22, 28);
    ctx.strokeStyle = 'rgba(60,40,30,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + wx, y + wy, 22, 28);
    ctx.beginPath();
    ctx.moveTo(x + wx + 11, y + wy);
    ctx.lineTo(x + wx + 11, y + wy + 28);
    ctx.stroke();
  });
}

function paintTown(ctx, P, altered) {
  // Chimney smoke belongs to the tall house.
  const puffs = altered('smoke') ? 2 : 4;
  for (let i = 0; i < puffs; i++) {
    circle(ctx, 252 + i * 20, 292 - i * 30, 16 + i * 6, 'rgba(240,236,250,0.85)');
  }
  house(ctx, P, 222, 372, 128, 150, P.roof, [
    [18, 34, true],
    [68, 34, !altered('window')],
    [18, 84, true],
  ]);
  ctx.fillStyle = '#6b4a4a';
  ctx.fillRect(240, 300, 24, 44);
  house(ctx, P, 368, 398, 108, 124, '#5d6e8c', [
    [16, 30, true],
    [62, 30, true],
  ]);
  house(ctx, P, 560, 392, 116, 130, '#7a5a7d', [
    [18, 32, false],
    [66, 32, true],
  ]);
  // Shop sign with (or without) its fish.
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(470, 436, 8, 86);
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.roundRect(438, 442, 82, 58, 8);
  ctx.fill();
  ctx.strokeStyle = '#8c6a4a';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!altered('sign')) {
    ctx.fillStyle = '#2e8b8b';
    ctx.beginPath();
    ctx.ellipse(472, 471, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(494, 471);
    ctx.lineTo(510, 458);
    ctx.lineTo(510, 484);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 460, 467, 3.5, '#f3ead8');
  } else {
    ctx.strokeStyle = '#2e8b8b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(452, 458 + i * 14);
      ctx.quadraticCurveTo(466, 448 + i * 14, 480, 458 + i * 14);
      ctx.quadraticCurveTo(494, 468 + i * 14, 506, 458 + i * 14);
    }
    ctx.stroke();
  }
}

function paintClockTower(ctx, P, altered) {
  ctx.fillStyle = P.wall;
  ctx.fillRect(672, 330, 70, 192);
  ctx.fillStyle = P.wallShade;
  ctx.fillRect(728, 330, 14, 192);
  ctx.fillStyle = '#5d6e8c';
  ctx.beginPath();
  ctx.moveTo(660, 334);
  ctx.lineTo(707, 262);
  ctx.lineTo(754, 334);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 707, 262, 6, '#ffd98a');
  circle(ctx, 706, 378, 34, '#f7efdc');
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(706, 378, 34, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.fillStyle = '#4a3428';
    circle(ctx, 706 + Math.sin(a) * 27, 378 - Math.cos(a) * 27, 2.4, '#4a3428');
  }
  // Hands: about ten past six, or twenty to nine when altered. The
  // difference marker sits on the tower roofline so clicks land fairly.
  const [hourA, minA] = altered('clock') ? [8.66, 8] : [6.16, 2];
  const hand = (turns, len, width) => {
    const a = (turns / 12) * Math.PI * 2;
    ctx.strokeStyle = '#33304a';
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(706, 378);
    ctx.lineTo(706 + Math.sin(a) * len, 378 - Math.cos(a) * len);
    ctx.stroke();
  };
  hand(hourA, 18, 6);
  hand(minA, 26, 4);
  circle(ctx, 706, 378, 4, '#c74b50');
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(694, 448, 24, 34);
}

function lantern(ctx, x, y, colour, glow) {
  circle(ctx, x, y, 26, `rgba(255,205,120,${0.25 * glow})`);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 15, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,30,0.55)';
  ctx.lineWidth = 2;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y, 4, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(x - 7, y - 24, 14, 6);
  ctx.fillRect(x - 7, y + 18, 14, 6);
  ctx.strokeStyle = '#e8c39a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 24);
  ctx.lineTo(x, y + 36);
  ctx.stroke();
}

function paintLanternStrings(ctx, P, clutter, altered) {
  const strings = [
    { x0: 210, y0: 170, x1: 560, y1: 155, sag: 45, n: 6 },
    { x0: 560, y0: 155, x1: 900, y1: 190, sag: 42, n: 6 },
  ];
  if (clutter > 0) strings.push({ x0: 300, y0: 300, x1: 760, y1: 295, sag: 36, n: 7 });
  const colours = ['#e4572e', '#f2a541', '#d1495b', '#f2d16b'];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(30,25,50,0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag * 2, s.x1, s.y1);
    ctx.stroke();
    for (let i = 1; i < s.n; i++) {
      const t = i / s.n;
      const x = (1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * ((s.x0 + s.x1) / 2) + t * t * s.x1;
      const y =
        (1 - t) * (1 - t) * s.y0 +
        2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag * 2) +
        t * t * s.y1;
      let colour = colours[(i + si) % colours.length];
      // The hero lantern of the first string sits near (432, 214).
      if (si === 0 && i === 3) colour = altered('lantern') ? '#3a86c8' : '#e4572e';
      lantern(ctx, x, y + 26, colour, P.lampGlow);
    }
  });
}

function paintSea(ctx, rnd, P, altered) {
  const sea = ctx.createLinearGradient(0, 535, 0, SCENE_H);
  sea.addColorStop(0, P.seaTop);
  sea.addColorStop(1, P.seaLow);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 535, SCENE_W, SCENE_H - 535);
  // Wavelets
  ctx.strokeStyle = 'rgba(200,225,255,0.35)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 960 + 10;
    const y = 552 + rnd() * 190;
    const w = 16 + rnd() * 30;
    ctx.globalAlpha = 0.25 + rnd() * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Moon path on the water
  ctx.fillStyle = 'rgba(247,227,172,0.35)';
  for (let i = 0; i < 9; i++) {
    const w = 90 - i * 6;
    ctx.beginPath();
    ctx.ellipse(848 + Math.sin(i * 1.7) * 14, 560 + i * 22, w / 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lantern reflections: a shimmering column that can vanish.
  if (!altered('reflection')) {
    ctx.fillStyle = 'rgba(244,140,70,0.6)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(505 + Math.sin(i * 2.1) * 10, 596 + i * 20, 36 - i * 3, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,217,138,0.4)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(150 + Math.sin(i * 1.9) * 8, 600 + i * 24, 26 - i * 2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function boat(ctx, x, y, s, hull, sailColour, emblem, altered) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Mast and flag
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(0, -150);
  ctx.stroke();
  if (emblem === 'hero') {
    ctx.fillStyle = altered('flag') ? '#3a86c8' : '#e4572e';
    ctx.beginPath();
    if (altered('flag')) {
      ctx.rect(2, -152, 44, 24);
    } else {
      ctx.moveTo(2, -152);
      ctx.lineTo(52, -140);
      ctx.lineTo(2, -126);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Sails
  ctx.fillStyle = sailColour;
  ctx.beginPath();
  ctx.moveTo(6, -142);
  ctx.quadraticCurveTo(74, -80, 66, 18);
  ctx.lineTo(6, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.moveTo(-6, -128);
  ctx.quadraticCurveTo(-58, -70, -52, 18);
  ctx.lineTo(-6, 18);
  ctx.closePath();
  ctx.fill();
  if (emblem === 'hero') {
    if (altered('sail')) {
      // A teal wave instead of the sun.
      ctx.strokeStyle = '#2e8b8b';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(18, -72 + i * 22);
        ctx.quadraticCurveTo(32, -86 + i * 22, 46, -72 + i * 22);
        ctx.stroke();
      }
    } else {
      circle(ctx, 34, -66, 19, '#f2a541');
      ctx.strokeStyle = '#e4572e';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(34 + Math.cos(a) * 24, -66 + Math.sin(a) * 24);
        ctx.lineTo(34 + Math.cos(a) * 32, -66 + Math.sin(a) * 32);
        ctx.stroke();
      }
    }
  }
  // Hull
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-78, 26);
  ctx.lineTo(84, 26);
  ctx.lineTo(58, 66);
  ctx.lineTo(-50, 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-78, 26, 162, 8);
  ctx.restore();
}

function paintBoats(ctx, P, altered) {
  boat(ctx, 300, 612, 0.62, '#5d6e8c', '#e8e2d2', 'plain', altered);
  boat(ctx, 612, 596, 1, '#8c4a56', '#f7efdc', 'hero', altered);
  boat(ctx, 880, 630, 0.55, '#2e6e6e', '#efe6d4', 'plain', altered);
  void P;
}

function paintDock(ctx, P, altered) {
  ctx.fillStyle = P.dock;
  ctx.beginPath();
  ctx.moveTo(0, 760);
  ctx.lineTo(0, 688);
  ctx.lineTo(1000, 660);
  ctx.lineTo(1000, 760);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,18,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 115;
    ctx.beginPath();
    ctx.moveTo(x, 686 - i * 3.2);
    ctx.lineTo(x - 26, 760);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,180,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 688);
  ctx.lineTo(1000, 660);
  ctx.stroke();
  // Crates and barrels
  ctx.fillStyle = '#8a623f';
  ctx.fillRect(96, 640, 54, 48);
  ctx.fillRect(122, 600, 46, 42);
  ctx.strokeStyle = 'rgba(50,32,20,0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 640, 54, 48);
  ctx.strokeRect(122, 600, 46, 42);
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath();
  ctx.ellipse(206, 662, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3428';
  ctx.beginPath();
  ctx.ellipse(206, 662, 24, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Flower pot: pink blooms, or white ones when altered.
  ctx.fillStyle = '#b45a41';
  ctx.beginPath();
  ctx.moveTo(332, 628);
  ctx.lineTo(392, 628);
  ctx.lineTo(382, 678);
  ctx.lineTo(342, 678);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f7a4e';
  for (const [x, y] of [[344, 616], [362, 604], [380, 616], [352, 626], [372, 626]]) {
    circle(ctx, x, y, 13, '#3f7a4e');
  }
  const bloom = altered('flowers') ? '#f7efdc' : '#ef7aa0';
  for (const [x, y] of [[344, 612], [362, 600], [380, 612], [353, 622], [371, 622]]) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5.5, bloom);
    }
    circle(ctx, x, y, 3.5, '#f2d16b');
  }
}

function paintMarketStall(ctx, P, altered) {
  // Stall body sits behind the umbrella on the right of the dock.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(764, 512, 128, 156);
  ctx.fillStyle = '#8a623f';
  ctx.fillRect(756, 500, 144, 18);
  const goods = ['#e4572e', '#f2a541', '#7fb069', '#d1495b', '#f2d16b', '#e4572e'];
  goods.forEach((c, i) => circle(ctx, 782 + i * 20, 492, 11, c));
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(828, 512);
  ctx.lineTo(828, 404);
  ctx.stroke();
  // Striped umbrella: red and cream, or teal and cream when altered.
  const stripe = altered('umbrella') ? '#2e8b8b' : '#c74b50';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(716, 466);
  ctx.quadraticCurveTo(828, 372, 940, 466);
  ctx.quadraticCurveTo(884, 438, 828, 466);
  ctx.quadraticCurveTo(772, 438, 716, 466);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripe : '#f7efdc';
    ctx.fillRect(716 + i * 28, 372, 28, 100);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,35,30,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(716, 466);
  ctx.quadraticCurveTo(828, 372, 940, 466);
  ctx.stroke();
  circle(ctx, 828, 398, 7, '#f2d16b');
  void P;
}

function paintCat(ctx, altered) {
  if (altered('cat')) return;
  ctx.save();
  ctx.translate(762, 648);
  ctx.fillStyle = '#45456e';
  // Tail curled around
  ctx.strokeStyle = '#45456e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, 26);
  ctx.quadraticCurveTo(58, 30, 52, -2);
  ctx.stroke();
  // Body and head
  ctx.beginPath();
  ctx.ellipse(0, 8, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, -6, -26, 19, '#45456e');
  // Ears
  ctx.beginPath();
  ctx.moveTo(-22, -38);
  ctx.lineTo(-20, -56);
  ctx.lineTo(-8, -44);
  ctx.closePath();
  ctx.moveTo(2, -44);
  ctx.lineTo(12, -56);
  ctx.lineTo(13, -36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d1495b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-6, -14, 15, 0.25, Math.PI - 0.25);
  ctx.stroke();
  circle(ctx, -6, -2, 4.5, '#f2d16b');
  // Eyes
  circle(ctx, -13, -27, 3, '#ffd98a');
  circle(ctx, 1, -27, 3, '#ffd98a');
  ctx.restore();
}
