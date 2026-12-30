/**
 * The overfitting lab. Every "strategy" takes random long or short positions on
 * random daily returns, so none has any edge. We show the best of N on the data
 * it was picked on, then on data it never saw. Nothing here is a trading result.
 */
const IN = 504; // two years of trading days
const OUT = 252;
const DAYS = IN + OUT;

/** mulberry32: small seeded generator, so a market can be replayed. */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const sharpe = (series: Float32Array, from: number, to: number) => {
  let sum = 0;
  let squares = 0;
  for (let i = from; i < to; i++) {
    sum += series[i];
    squares += series[i] * series[i];
  }
  const n = to - from;
  const mean = sum / n;
  return (mean / Math.sqrt(squares / n - mean * mean)) * Math.sqrt(252);
};

function createMarket(seed: number) {
  const rnd = random(seed * 1000003);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const returns = Float32Array.from({ length: DAYS }, () => gauss() * 0.01);
  /** Daily profit and loss of the best in-sample strategy among the first `tries`. */
  return (tries: number) => {
    const pick = random((seed * 1000003) ^ 0x5bf03635);
    let best = new Float32Array(DAYS);
    let score = -Infinity;
    const pnl = new Float32Array(DAYS);
    for (let s = 0; s < tries; s++) {
      let position = 1;
      for (let day = 0; day < DAYS; day++) {
        if (day % 5 === 0) position = pick() < 0.5 ? -1 : 1;
        pnl[day] = position * returns[day];
      }
      const value = sharpe(pnl, 0, IN);
      if (value > score) {
        score = value;
        best = pnl.slice();
      }
    }
    return best;
  };
}

export function startLab(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const slider = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  const reroll = root.querySelector<HTMLButtonElement>('button')!;
  const out = (name: string) => root.querySelector<HTMLElement>(`[data-out="${name}"]`)!;
  const locale = root.dataset.locale || 'en-US';
  const labelIn = root.dataset.labelIn ?? '';
  const labelOut = root.dataset.labelOut ?? '';
  const ariaStrategies = root.dataset.ariaStrategies ?? '{count}';
  let seed = 1;
  let market = createMarket(seed);
  let curve = new Float32Array(DAYS);

  const draw = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    const { clientWidth: w, clientHeight: h } = canvas;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    const g = canvas.getContext('2d')!;
    g.scale(ratio, ratio);
    const style = getComputedStyle(root);
    const equity: number[] = [];
    curve.reduce((total, value) => (equity.push(total + value), total + value), 0);
    const low = Math.min(0, ...equity);
    const high = Math.max(0, ...equity);
    const x = (i: number) => (i / (DAYS - 1)) * w;
    const y = (v: number) => h - 8 - ((v - low) / (high - low || 1)) * (h - 30);
    g.fillStyle = 'rgba(255, 146, 94, 0.09)';
    g.fillRect(x(IN), 0, w - x(IN), h);
    g.strokeStyle = 'rgba(153, 206, 223, 0.25)';
    g.beginPath();
    g.moveTo(0, y(0));
    g.lineTo(w, y(0));
    g.stroke();
    const line = (from: number, to: number, colour: string) => {
      g.strokeStyle = colour;
      g.lineWidth = 2;
      g.beginPath();
      for (let i = from; i < to; i++) g.lineTo(x(i), y(equity[i]));
      g.stroke();
    };
    line(0, IN + 1, style.getPropertyValue('--glacier'));
    line(IN, DAYS, style.getPropertyValue('--alpen'));
    g.font = '11px sans-serif';
    g.fillStyle = style.getPropertyValue('--ink-3');
    g.fillText(labelIn, 4, 12);
    g.textAlign = 'right';
    g.fillText(labelOut, w - 4, 12);
  };

  const update = () => {
    // The slider is logarithmic: 0..100 covers 1 to 1000 strategies.
    const tries = Math.round(10 ** (Number(slider.value) * 0.03));
    const formattedTries = tries.toLocaleString(locale);
    curve = market(tries);
    out('tries').textContent = formattedTries;
    out('in').textContent = sharpe(curve, 0, IN).toFixed(2);
    out('out').textContent = sharpe(curve, IN, DAYS).toFixed(2);
    slider.setAttribute('aria-valuetext', ariaStrategies.replace('{count}', formattedTries));
    draw();
  };

  slider.addEventListener('input', update);
  reroll.addEventListener('click', () => {
    market = createMarket(++seed);
    update();
  });
  new ResizeObserver(draw).observe(canvas);
  update();
}
