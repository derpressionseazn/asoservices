// Faces are painted on a canvas that wraps the front of the head.
// All coordinates are in a 256 x 256 space.

const css = (hex) => `#${hex.toString(16).padStart(6, '0')}`;
const EYE_Y = 118;
const EYES = [84, 172];

const MOODS = {
  neutral: { lid: 0.2, brow: [0, 0], look: [0, 0], mouth: 'soft' },
  sly:     { lid: 0.48, brow: [6, -9], look: [4, 0], mouth: 'smirk' },
  nervous: { lid: 0, brow: [-8, 3], look: [-7, 1], mouth: 'wobble' },
  happy:   { lid: 0.3, brow: [-5, -3], look: [0, 0], mouth: 'grin' },
  wink:    { lid: 0.2, brow: [-4, -4], look: [2, 0], mouth: 'smirk', wink: true },
  sad:     { lid: 0.35, brow: [-7, 6], look: [0, 4], mouth: 'frown' },
  angry:   { lid: 0.12, brow: [13, -10], look: [0, 0], mouth: 'shout' },
};

export function drawFace(c, p, mood, { blink = false, talk = false, drunk = 0 } = {}) {
  const base = MOODS[mood] || MOODS.neutral;
  // Drinking droops the eyelids and reddens the cheeks and nose.
  const m = { ...base, lid: Math.min(0.62, base.lid + drunk * 0.34) };
  // Some people's resting face is a grin.
  if (p.sunny && (mood === 'neutral' || mood === 'wink')) m.mouth = 'grin';
  if (p.sunny && mood === 'sad') m.mouth = 'soft';
  const ink = '#2a1a1c';
  c.clearRect(0, 0, 256, 256);
  c.lineCap = c.lineJoin = 'round';

  if (p.beard === 'stubble' || p.id === 'tony') {
    c.fillStyle = 'rgba(70,45,35,0.2)';
    c.beginPath(); c.ellipse(128, 205, 54, 36, 0, 0, 7); c.fill();
  } else if (p.beard === 'full') {
    c.strokeStyle = css(p.hair); c.lineWidth = 9;
    c.beginPath(); c.moveTo(96, 189); c.quadraticCurveTo(128, 170, 160, 189); c.stroke(); // moustache
    c.fillStyle = css(p.hair); c.beginPath(); c.ellipse(128, 229, 40, 15, 0, 0, 7); c.fill();
  } else if (p.beard === 'goatee') {
    c.strokeStyle = '#191214'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(94, 190); c.quadraticCurveTo(128, 168, 162, 190); c.stroke(); // moustache
    c.lineWidth = 3; c.beginPath(); c.moveTo(94, 190); c.lineTo(100, 218); c.moveTo(162, 190); c.lineTo(156, 218); c.stroke();
    c.fillStyle = '#191214'; c.beginPath(); c.ellipse(128, 226, 30, 15, 0, 0, 7); c.fill();
  }

  // Soft cheeks and nose shading.
  for (const x of [58, 198]) {
    const g = c.createRadialGradient(x, 156, 2, x, 156, 28);
    g.addColorStop(0, `rgba(214,84,84,${0.34 + drunk * 0.45})`);
    g.addColorStop(1, 'rgba(214,84,84,0)');
    c.fillStyle = g;
    c.fillRect(x - 30, 126, 60, 60);
  }

  if (p.id === 'gretchen') {
    c.fillStyle = 'rgba(166,86,48,0.6)';
    for (const [x, y] of [[62, 148], [74, 156], [54, 160], [88, 150], [194, 148], [182, 156], [202, 160], [168, 150], [118, 140], [139, 143]]) {
      c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
    }
  }

  EYES.forEach((x, i) => {
    const side = i ? 1 : -1;
    const closed = blink || (m.wink && i === 1);
    const w = 25;
    const h = 19;
    if (closed) {
      c.strokeStyle = ink; c.lineWidth = 6;
      c.beginPath(); c.moveTo(x - w, EYE_Y + 1); c.quadraticCurveTo(x, EYE_Y + 15, x + w, EYE_Y + 1); c.stroke();
    } else {
      const almond = () => {
        c.beginPath();
        c.moveTo(x - w, EYE_Y + (i ? 3 : -2));
        c.quadraticCurveTo(x, EYE_Y - h * 1.5, x + w, EYE_Y + (i ? -2 : 3));
        c.quadraticCurveTo(x, EYE_Y + h * 1.35, x - w, EYE_Y + (i ? 3 : -2));
        c.closePath();
      };
      c.save();
      almond(); c.fillStyle = '#fffaf4'; c.fill(); c.clip();
      const [lx, ly] = m.look;
      c.fillStyle = p.eyes; c.beginPath(); c.arc(x + lx, EYE_Y + ly, 13.5, 0, 7); c.fill();
      c.fillStyle = '#140d10'; c.beginPath(); c.arc(x + lx, EYE_Y + ly, 7, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx + 5, EYE_Y + ly - 5, 3.8, 0, 7); c.fill();
      // Upper lid drops with the mood.
      c.fillStyle = css(p.skin); c.fillRect(x - w, EYE_Y - h * 1.5, w * 2, h * 0.7 + h * 1.3 * m.lid);
      c.restore();
      const lidY = EYE_Y - h * 0.78 + h * 1.3 * m.lid;
      c.strokeStyle = ink; c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x - w, EYE_Y + (i ? 3 : -2));
      c.quadraticCurveTo(x, lidY * 2 - EYE_Y - 1, x + w, EYE_Y + (i ? -2 : 3));
      c.stroke();
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - w + 5, EYE_Y + 7); c.quadraticCurveTo(x, EYE_Y + h * 1.25, x + w - 5, EYE_Y + 7); c.stroke();
    }
    // Lashes at the outer corner.
    c.strokeStyle = ink; c.lineWidth = 4;
    if (!p.male) { c.beginPath(); c.moveTo(x + side * (w - 2), EYE_Y); c.lineTo(x + side * (w + 8), EYE_Y - 8); c.stroke(); }

    // Brow: [inner drop, outer drop], positive is lower.
    const [inner, outer] = m.wink && i === 1 ? [4, 4] : m.brow;
    c.strokeStyle = css(p.id === 'ashley' ? 0x241d22 : p.hair); c.lineWidth = p.male ? 11 : 7.5;
    c.beginPath();
    c.moveTo(x - side * 23, 84 + inner);
    c.quadraticCurveTo(x + side * 6, 72 + (inner + outer) / 2, x + side * 28, 85 + outer);
    c.stroke();
  });

  if (drunk > 0.3) {
    c.fillStyle = `rgba(214,70,70,${drunk * 0.45})`;
    c.beginPath(); c.ellipse(128, 155, 17, 12, 0, 0, 7); c.fill();
  }

  // Nose.
  c.strokeStyle = 'rgba(110,50,35,0.55)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(118, 156); c.quadraticCurveTo(128, 163, 138, 156); c.stroke();

  // Mouth.
  const y = 192;
  const line = (...q) => { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); };
  if (talk || m.mouth === 'grin' || m.mouth === 'shout') {
    const depth = talk ? 21 : 26;
    const half = talk ? 21 : 34;
    c.beginPath();
    c.moveTo(128 - half, y - 6);
    c.quadraticCurveTo(128, y - (talk ? 14 : 2), 128 + half, y - 6);
    c.quadraticCurveTo(128, y - 6 + depth * 1.9, 128 - half, y - 6);
    c.closePath();
    c.fillStyle = '#6b1c26'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(80, y - 14, 96, 14); c.restore();
    c.strokeStyle = p.lips; c.lineWidth = 6; c.stroke();
    return;
  }
  // Closed lips: a fuller lower lip under a darker mouth line.
  const shape = {
    soft: [104, y, 128, y + 10, 152, y],
    smirk: [102, y + 3, 134, y + 12, 160, y - 9],
    wobble: [106, y + 3, 128, y - 5, 150, y + 4],
    frown: [106, y + 7, 128, y - 8, 150, y + 7],
  }[m.mouth];
  c.strokeStyle = p.lips; c.lineWidth = 12;
  line(...shape);
  c.strokeStyle = 'rgba(70,15,25,0.8)'; c.lineWidth = 3;
  line(...shape);
}
