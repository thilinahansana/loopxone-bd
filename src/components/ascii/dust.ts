const GLYPHS = ["*", "+", ".", "'", "o"];
const BLEED = 110;
const FORM = 1.15;
const TOTAL = 1.6;

type Mote = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; wait: number; ch: string };

/**
 * Forms a piece of text out of flying dust. The letters are drawn off screen
 * exactly where the browser laid them out, sampled into points, and a swarm
 * settles onto them; then the real text fades in over the top.
 */
export function formFromDust(text: HTMLElement, onDone: () => void): () => void {
  const node = text.firstChild;
  const style = getComputedStyle(text);
  const box = text.getBoundingClientRect();
  if (!(node instanceof Text) || !box.width) {
    onDone();
    return () => undefined;
  }
  const width = Math.ceil(box.width);
  const height = Math.ceil(box.height);
  const stencil = document.createElement("canvas");
  stencil.width = width;
  stencil.height = height;
  const pen = stencil.getContext("2d", { willReadFrequently: true });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!pen || !ctx) {
    onDone();
    return () => undefined;
  }

  pen.font = `${style.fontStyle} ${Math.max(500, Number(style.fontWeight))} ${style.fontSize} ${style.fontFamily}`;
  pen.textBaseline = "alphabetic";
  const range = document.createRange();
  const upper = style.textTransform === "uppercase";
  for (let i = 0; i < node.length; i++) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const at = range.getBoundingClientRect();
    if (!at.width) continue;
    const letter = upper ? node.data[i].toUpperCase() : node.data[i];
    const m = pen.measureText(letter);
    const rise = m.fontBoundingBoxAscent;
    pen.fillText(letter, at.left - box.left, at.top - box.top + (at.height - rise - m.fontBoundingBoxDescent) / 2 + rise);
  }

  const { data } = pen.getImageData(0, 0, width, height);
  let ink = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 110) ink++;
  const step = Math.max(2, Math.sqrt(ink / 2200));
  const motes: Mote[] = [];
  const far = Math.max(width, 260) * 0.75;
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] <= 110) continue;
      const a = Math.random() * Math.PI * 2;
      const out = far * (0.35 + Math.random() * 0.8);
      motes.push({
        x: width / 2 + Math.cos(a) * out,
        y: height / 2 + Math.sin(a) * out * 0.5,
        vx: -Math.sin(a) * 7,
        vy: Math.cos(a) * 4,
        tx: x,
        ty: y,
        wait: (x / width) * 0.32 + Math.random() * 0.2,
        ch: GLYPHS[motes.length % GLYPHS.length],
      });
    }
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = (width + BLEED * 2) * dpr;
  canvas.height = (height + BLEED * 2) * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "dust-layer";
  canvas.style.width = `${width + BLEED * 2}px`;
  canvas.style.height = `${height + BLEED * 2}px`;
  document.body.append(canvas);

  const colour = style.color;
  let raf = 0;
  let last = performance.now();
  let t = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };
  const frame = (now: number) => {
    const steps = Math.min(3, Math.max(1, Math.round((now - last) / (1000 / 60))));
    last = now;
    for (let s = 0; s < steps; s++) {
      t += 1 / 60;
      for (const m of motes) {
        const pull = Math.min(1, Math.max(0, (t - m.wait) / 0.45));
        m.vx = (m.vx + (m.tx - m.x) * 0.055 * pull) * 0.8;
        m.vy = (m.vy + (m.ty - m.y) * 0.055 * pull) * 0.8;
        m.x += m.vx;
        m.y += m.vy;
      }
    }
    // Follow the text, which may still be sliding into place.
    const at = text.getBoundingClientRect();
    canvas.style.transform = `translate(${at.left - BLEED}px, ${at.top - BLEED}px)`;
    ctx.clearRect(-BLEED, -BLEED, width + BLEED * 2, height + BLEED * 2);
    ctx.font = `700 11px ${style.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const swap = Math.min(1, Math.max(0, (t - FORM) / (TOTAL - FORM)));
    ctx.globalAlpha = Math.min(1, t * 5) * (1 - swap);
    text.style.opacity = String(swap);
    for (const m of motes) {
      const away = Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y);
      ctx.fillStyle = away > 14 ? "#c6a16b" : colour;
      if (away > 5) ctx.fillText(m.ch, m.x, m.y);
      else ctx.fillRect(m.x - step / 2, m.y - step / 2, step * 0.86, step * 0.86);
    }
    if (t >= TOTAL) {
      stop();
      onDone();
    } else raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}
