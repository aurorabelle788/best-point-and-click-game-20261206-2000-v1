// paint.js — the painted backgrounds of Emberwick. Every backdrop is drawn
// from layered shapes, gradients and speckle texture on the canvas: no image
// files, no borrowed art. One clear focal point per scene, a dusk palette
// throughout, and a deterministic seed so a scene always paints the same.
//
//   paintSquare     — the village square at dusk (the lighthouse is the focal point)
//   paintLighthouse — the lighthouse interior (the dark lantern is the focal point)
//   paintBeacon     — the lit lantern over the sleeping village (the ending)

/** A tiny deterministic random stream, so speckles never move between runs. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Soft vignette: darkens the corners so the middle of the scene reads first. */
export function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, h * 0.95);
  g.addColorStop(0, 'rgba(10, 8, 20, 0)');
  g.addColorStop(1, 'rgba(10, 8, 20, 0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Hand-drawn speckle over a region: paint flecks, slightly darker or lighter. */
export function speckle(ctx, rand, x, y, w, h, count, alpha) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const r = 0.6 + rand() * 1.8;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255, 235, 200, ${alpha})` : `rgba(20, 12, 30, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A wobbly hand-drawn hill: a smooth curve with a slight painter's wobble. */
export function hill(ctx, x0, y0, x1, y1, peakX, peakY, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(peakX, peakY, x1, y1);
  ctx.lineTo(x1, 720);
  ctx.lineTo(x0, 720);
  ctx.closePath();
  ctx.fill();
}

/** The village square at dusk. Focal point: the lighthouse, right of centre. */
export function paintSquare(ctx, t, flags) {
  const rand = seeded(20261206);
  // Dusk sky: plum at the top, amber at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#2c2144');
  sky.addColorStop(0.55, '#5b3a5e');
  sky.addColorStop(0.85, '#c97e4a');
  sky.addColorStop(1, '#e8a55c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 560);

  // Early stars, fading in as the sky darkens.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
  for (let i = 0; i < 40; i += 1) {
    const sx = rand() * 1280;
    const sy = rand() * 240;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // A low moon, pale and watching.
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(180, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(246, 232, 200, 0.25)';
  ctx.beginPath();
  ctx.arc(180, 110, 52, 0, Math.PI * 2);
  ctx.fill();

  // Distant hills, two layers for depth.
  hill(ctx, 0, 470, 1280, 470, 320, 400, '#4a3350');
  hill(ctx, 0, 500, 1280, 500, 900, 430, '#3c2a44');

  // The lighthouse, tall and striped, right of centre: the focal point.
  ctx.save();
  ctx.translate(1085, 0);
  const tower = ctx.createLinearGradient(0, 180, 0, 540);
  tower.addColorStop(0, '#e8dcc8');
  tower.addColorStop(1, '#c9b49a');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(-52, 540);
  ctx.lineTo(-34, 190);
  ctx.lineTo(34, 190);
  ctx.lineTo(52, 540);
  ctx.closePath();
  ctx.fill();
  // Red bands, hand-painted, slightly uneven.
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(-44, 300);
  ctx.lineTo(-40, 250);
  ctx.lineTo(40, 250);
  ctx.lineTo(44, 300);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-48, 430);
  ctx.lineTo(-45, 380);
  ctx.lineTo(45, 380);
  ctx.lineTo(48, 430);
  ctx.closePath();
  ctx.fill();
  // The lamp room: dark while the lantern is out, glowing when lit.
  ctx.fillStyle = '#2a2138';
  ctx.fillRect(-40, 140, 80, 52);
  if (flags.lanternLit) {
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(-32, 148, 64, 36);
    const beam = ctx.createLinearGradient(0, 166, -420, 120);
    beam.addColorStop(0, 'rgba(255, 233, 160, 0.5)');
    beam.addColorStop(1, 'rgba(255, 233, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(-420, 90);
    ctx.lineTo(-420, 230);
    ctx.lineTo(0, 184);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#171226';
    ctx.fillRect(-32, 148, 64, 36);
  }
  // The little roof and the door.
  ctx.fillStyle = '#5b3a4a';
  ctx.beginPath();
  ctx.moveTo(-48, 140);
  ctx.lineTo(0, 104);
  ctx.lineTo(48, 140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2e22';
  ctx.fillRect(-20, 470, 40, 70);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(12, 505, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mara's cottage, left of centre, warm windows.
  ctx.fillStyle = '#6a4a3a';
  ctx.fillRect(230, 400, 170, 140);
  ctx.fillStyle = '#7a3a30';
  ctx.beginPath();
  ctx.moveTo(215, 400);
  ctx.lineTo(315, 330);
  ctx.lineTo(415, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(260, 430, 34, 40);
  ctx.fillRect(336, 430, 34, 40);
  ctx.fillStyle = '#4a2e22';
  ctx.fillRect(300, 470, 30, 70);

  // The old oak, far left, huge and leaning over the square.
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.quadraticCurveTo(50, 420, 90, 320);
  ctx.quadraticCurveTo(110, 280, 130, 300);
  ctx.quadraticCurveTo(150, 420, 140, 560);
  ctx.closePath();
  ctx.fill();
  // The hollow: a dark mouth in the trunk.
  ctx.fillStyle = flags.oakLit ? '#2a1a2e' : '#0c0812';
  ctx.beginPath();
  ctx.ellipse(105, 420, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  if (flags.oakLit) {
    ctx.fillStyle = 'rgba(190, 255, 120, 0.5)';
    ctx.beginPath();
    ctx.ellipse(105, 420, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!flags.keyTaken) {
      ctx.fillStyle = '#f2c95c';
      ctx.beginPath();
      ctx.arc(105, 428, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Canopy: three overlapping painted blobs.
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath();
  ctx.arc(40, 280, 70, 0, Math.PI * 2);
  ctx.arc(120, 250, 80, 0, Math.PI * 2);
  ctx.arc(190, 290, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3c5c34';
  ctx.beginPath();
  ctx.arc(70, 260, 50, 0, Math.PI * 2);
  ctx.arc(140, 235, 55, 0, Math.PI * 2);
  ctx.fill();

  // The notice board, mid-right.
  ctx.fillStyle = '#5b4630';
  ctx.fillRect(742, 330, 76, 90);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(750, 338, 60, 74);
  ctx.fillStyle = '#8a7a5a';
  ctx.fillRect(758, 348, 44, 5);
  ctx.fillRect(758, 360, 44, 5);
  ctx.fillRect(758, 372, 30, 5);
  ctx.fillStyle = '#5b4630';
  ctx.fillRect(776, 420, 8, 60);

  // Cobblestone ground, warm and worn.
  const ground = ctx.createLinearGradient(0, 540, 0, 720);
  ground.addColorStop(0, '#8a6a4e');
  ground.addColorStop(1, '#5b4232');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 540, 1280, 180);
  ctx.strokeStyle = 'rgba(60, 40, 26, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 565 + row * 38;
    for (let x = (row % 2) * -30; x < 1280; x += 90) {
      ctx.beginPath();
      ctx.ellipse(x + 45, y, 42, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  speckle(ctx, rand, 0, 540, 1280, 180, 260, 0.12);

  // The garden, where the fireflies drift.
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath();
  ctx.ellipse(640, 560, 130, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3c5c34';
  ctx.beginPath();
  ctx.ellipse(600, 552, 60, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(690, 556, 55, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fireflies, drifting on slow circles when not yet caught.
  if (!flags.caughtFireflies) {
    for (let i = 0; i < 7; i += 1) {
      const a = t / 1400 + (i * Math.PI * 2) / 7;
      const fx = 640 + Math.cos(a) * (60 + (i % 3) * 28);
      const fy = 500 + Math.sin(a * 1.3) * 22 - (i % 2) * 14;
      const glow = 0.5 + 0.5 * Math.sin(t / 260 + i * 2);
      ctx.fillStyle = `rgba(216, 255, 122, ${0.35 + glow * 0.55})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5 + glow * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The porch jar, when Pip has not taken it yet.
  if (!flags.hasJar) {
    ctx.fillStyle = 'rgba(190, 220, 235, 0.45)';
    ctx.strokeStyle = '#dfeef5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(196, 500, 34, 40, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b98a4e';
    ctx.fillRect(202, 494, 22, 8);
  }

  // Biscuit the cat, on the low wall.
  ctx.fillStyle = '#3a2e44';
  ctx.fillRect(470, 520, 110, 22);
  ctx.fillStyle = '#e8a54c';
  ctx.beginPath();
  ctx.ellipse(525, 505, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(552, 492, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(544, 482);
  ctx.lineTo(548, 472);
  ctx.lineTo(552, 482);
  ctx.moveTo(556, 482);
  ctx.lineTo(560, 472);
  ctx.lineTo(562, 482);
  ctx.fill();
  ctx.strokeStyle = '#e8a54c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(500, 510);
  ctx.quadraticCurveTo(480, 495, 492, 482);
  ctx.stroke();

  vignette(ctx, 1280, 720);
}

/** The lighthouse interior. Focal point: the Great Lantern, centre, dark. */
export function paintLighthouse(ctx, t, flags) {
  const rand = seeded(77031);
  // Stone walls, cold blue-grey, with a warm pool of light at the floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 720);
  wall.addColorStop(0, '#241f33');
  wall.addColorStop(0.6, '#322a44');
  wall.addColorStop(1, '#1c1626');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(12, 8, 20, 0.5)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 8; row += 1) {
    const y = 40 + row * 80;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
    for (let x = (row % 2) * 60; x < 1280; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 80);
      ctx.stroke();
    }
  }

  // A small round window, moonlight coming through.
  ctx.fillStyle = '#0c0812';
  ctx.beginPath();
  ctx.arc(420, 150, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8c8a0';
  ctx.beginPath();
  ctx.arc(420, 150, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(216, 200, 160, 0.12)';
  ctx.beginPath();
  ctx.moveTo(420, 150);
  ctx.lineTo(560, 560);
  ctx.lineTo(300, 560);
  ctx.closePath();
  ctx.fill();

  // The winding stairs, right side: solid stone steps climbing from the
  // floor into a dark landing, with a handrail, so they read as stairs.
  ctx.fillStyle = '#241f33';
  ctx.fillRect(880, 150, 150, 40);
  for (let i = 0; i < 8; i += 1) {
    const sy = 540 - i * 48;
    const sx = 880 + i * 12;
    const sw = 150 - i * 12;
    ctx.fillStyle = i % 2 ? '#4a3a5e' : '#413350';
    ctx.fillRect(sx, sy, sw, 48);
    ctx.fillStyle = 'rgba(255, 233, 180, 0.18)';
    ctx.fillRect(sx, sy, sw, 5);
  }
  ctx.strokeStyle = '#6a5478';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(880, 540);
  ctx.lineTo(1030, 156);
  ctx.stroke();
  ctx.strokeStyle = '#3a2e4a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const bx = 900 + i * 26;
    const by = 520 - i * 74;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + 40);
    ctx.stroke();
  }

  // The shelf with the oil can, left side.
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(90, 300, 190, 14);
  ctx.fillRect(90, 380, 190, 14);
  ctx.fillStyle = '#5b4630';
  ctx.fillRect(100, 314, 8, 66);
  ctx.fillRect(262, 314, 8, 66);
  if (!flags.oilTaken) {
    ctx.fillStyle = '#7a6a8a';
    ctx.beginPath();
    ctx.roundRect(150, 240, 70, 60, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9b8d8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(214, 252);
    ctx.lineTo(238, 232);
    ctx.lineTo(238, 246);
    ctx.lineTo(214, 262);
    ctx.closePath();
    ctx.fillStyle = '#8d7a9e';
    ctx.fill();
  }
  // Books and a jar of pickles, for the shelf's character.
  ctx.fillStyle = '#7a3a30';
  ctx.fillRect(110, 340, 18, 40);
  ctx.fillStyle = '#3a5c7a';
  ctx.fillRect(130, 336, 16, 44);
  ctx.fillStyle = '#5c7a3a';
  ctx.fillRect(148, 344, 14, 36);

  // The desk, right side, with the matches drawer.
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(1020, 420, 170, 16);
  ctx.fillRect(1030, 436, 12, 120);
  ctx.fillRect(1168, 436, 12, 120);
  ctx.fillStyle = '#5b4630';
  ctx.fillRect(1030, 436, 150, 44);
  ctx.strokeStyle = '#2a1e16';
  ctx.strokeRect(1030, 436, 150, 44);
  if (!flags.matchesTaken) {
    ctx.fillStyle = '#a34a3a';
    ctx.fillRect(1080, 400, 46, 22);
    ctx.fillStyle = '#e8c9a0';
    ctx.fillRect(1084, 404, 38, 4);
  }
  // A candle on the desk, guttering.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(1150, 392, 10, 30);
  const flick = 0.7 + 0.3 * Math.sin(t / 90);
  ctx.fillStyle = `rgba(255, 200, 90, ${flick})`;
  ctx.beginPath();
  ctx.ellipse(1155, 386, 4, 7 + flick * 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stone floor.
  ctx.fillStyle = '#2e2638';
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(12, 8, 20, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(1280, 640);
  ctx.stroke();
  speckle(ctx, rand, 0, 560, 1280, 160, 180, 0.1);

  // The Great Lantern, centre: a brass giant on a stone plinth.
  ctx.fillStyle = '#3a2e44';
  ctx.fillRect(560, 500, 160, 60);
  ctx.fillStyle = '#2a2138';
  ctx.fillRect(580, 470, 120, 34);
  // Brass frame.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(590, 210, 100, 16);
  ctx.fillRect(590, 440, 100, 16);
  ctx.fillRect(590, 210, 12, 246);
  ctx.fillRect(678, 210, 12, 246);
  ctx.fillStyle = '#a3853a';
  ctx.beginPath();
  ctx.moveTo(580, 210);
  ctx.lineTo(640, 170);
  ctx.lineTo(700, 210);
  ctx.closePath();
  ctx.fill();
  // The glass: dark while unlit, blazing when lit.
  if (flags.lanternLit) {
    const glow = ctx.createRadialGradient(640, 330, 10, 640, 330, 260);
    glow.addColorStop(0, 'rgba(255, 233, 160, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 160, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(340, 60, 600, 540);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(606, 226, 68, 214);
    ctx.fillStyle = '#fff6cc';
    ctx.beginPath();
    ctx.ellipse(640, 330, 22, 80, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (flags.lanternOiled) {
    // Oiled and waiting: amber oil fills the glass, the wick stands in it,
    // and a faint warm glow says "one spark and this burns".
    const oil = ctx.createLinearGradient(0, 226, 0, 440);
    oil.addColorStop(0, '#8a5a1a');
    oil.addColorStop(0.6, '#c98a2a');
    oil.addColorStop(1, '#e8b64c');
    ctx.fillStyle = oil;
    ctx.fillRect(606, 226, 68, 214);
    ctx.fillStyle = 'rgba(255, 233, 160, 0.18)';
    ctx.fillRect(606, 226, 14, 214);
    ctx.fillStyle = 'rgba(255, 220, 120, 0.25)';
    ctx.fillRect(606, 226, 68, 26);
    ctx.strokeStyle = '#3a2a0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(606, 330);
    ctx.lineTo(674, 330);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#171226';
    ctx.fillRect(606, 226, 68, 214);
  }
  // The wick, a thin dark line in the glass.
  ctx.strokeStyle = '#0c0812';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 440);
  ctx.lineTo(640, 400);
  ctx.stroke();

  // The door back outside, far left.
  ctx.fillStyle = '#2a1e16';
  ctx.fillRect(20, 400, 70, 160);
  ctx.strokeStyle = '#4a3428';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 400, 70, 160);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(76, 480, 4, 0, Math.PI * 2);
  ctx.fill();

  vignette(ctx, 1280, 720);
}

/** The ending: the lit lantern over the sleeping village, festival lights. */
export function paintBeacon(ctx, t) {
  const rand = seeded(9911);
  // Night sky, deep blue, full of stars.
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#0e0a24');
  sky.addColorStop(0.7, '#2c2144');
  sky.addColorStop(1, '#5b3a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 480);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
  for (let i = 0; i < 90; i += 1) {
    const sx = rand() * 1280;
    const sy = rand() * 380;
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 800 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // The lighthouse, seen from above the village, its beam sweeping.
  ctx.fillStyle = '#c9b49a';
  ctx.beginPath();
  ctx.moveTo(600, 480);
  ctx.lineTo(618, 200);
  ctx.lineTo(662, 200);
  ctx.lineTo(680, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(606, 340);
  ctx.lineTo(612, 300);
  ctx.lineTo(668, 300);
  ctx.lineTo(674, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2138';
  ctx.fillRect(606, 150, 68, 52);
  ctx.fillStyle = '#ffe9a0';
  ctx.fillRect(614, 158, 52, 36);
  // The sweeping beam.
  const sweep = (t / 4000) % (Math.PI * 2);
  const bx = 640 + Math.cos(sweep) * 420;
  const by = 176 + Math.sin(sweep) * 90;
  const beam = ctx.createLinearGradient(640, 176, bx, by);
  beam.addColorStop(0, 'rgba(255, 233, 160, 0.55)');
  beam.addColorStop(1, 'rgba(255, 233, 160, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(640, 160);
  ctx.lineTo(bx, by - 40);
  ctx.lineTo(bx, by + 40);
  ctx.lineTo(640, 194);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b3a4a';
  ctx.beginPath();
  ctx.moveTo(598, 150);
  ctx.lineTo(640, 116);
  ctx.lineTo(682, 150);
  ctx.closePath();
  ctx.fill();

  // The village below: rooftops and a hundred warm windows.
  ctx.fillStyle = '#241a30';
  ctx.fillRect(0, 480, 1280, 240);
  for (let i = 0; i < 14; i += 1) {
    const hx = 30 + i * 90 + (i % 3) * 12;
    const hw = 70 + (i % 4) * 10;
    const hh = 60 + (i % 3) * 22;
    ctx.fillStyle = i % 2 ? '#3a2a44' : '#32243c';
    ctx.fillRect(hx, 560 - hh, hw, hh + 60);
    ctx.fillStyle = '#4a2e3a';
    ctx.beginPath();
    ctx.moveTo(hx - 6, 560 - hh);
    ctx.lineTo(hx + hw / 2, 560 - hh - 30);
    ctx.lineTo(hx + hw + 6, 560 - hh);
    ctx.closePath();
    ctx.fill();
    // Warm festival windows.
    ctx.fillStyle = '#ffd98a';
    for (let w = 0; w < 3; w += 1) {
      const wx = hx + 12 + w * 22;
      const wy = 560 - hh + 18 + (w % 2) * 26;
      const on = Math.sin(t / 700 + i + w) > -0.4;
      if (on) ctx.fillRect(wx, wy, 12, 16);
    }
  }
  // Festival string lights across the square.
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(640, 590, 1280, 520);
  ctx.stroke();
  for (let i = 0; i < 24; i += 1) {
    const u = i / 23;
    const lx = u * 1280;
    const ly = 520 + Math.sin(u * Math.PI) * 58;
    const colors = ['#ffd98a', '#ff9a7a', '#9ad8ff', '#b8ff9a'];
    ctx.fillStyle = colors[i % 4];
    ctx.beginPath();
    ctx.arc(lx, ly + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireflies and sparks rising over the village.
  for (let i = 0; i < 20; i += 1) {
    const a = t / 1600 + i;
    const fx = 200 + ((i * 67) % 900) + Math.sin(a) * 20;
    const fy = 500 - ((t / 40 + i * 37) % 260);
    ctx.fillStyle = `rgba(216, 255, 122, ${0.4 + 0.4 * Math.sin(a * 2)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  vignette(ctx, 1280, 720);
}
