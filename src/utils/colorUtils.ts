import { Color } from '../types';

export const generateRandomColor = (): Color => {
  return {
    h: Math.floor(Math.random() * 360),
    s: Math.floor(Math.random() * 40) + 40, // 40-80%
    l: Math.floor(Math.random() * 40) + 30, // 30-70%
  };
};

export const getDiffColor = (base: Color, score: number): { color: Color; desc: string } => {
  // Difficulty scaling: delta starts at 15 and decreases as score increases.
  // We use a more gradual curve.
  // Level 0-5: 15-10
  // Level 5-15: 10-5
  // Level 15-30: 5-2
  // Level 30+: 2-1
  let delta = 15;
  if (score < 5) {
    delta = 15 - score;
  } else if (score < 15) {
    delta = 10 - Math.floor((score - 5) / 2);
  } else if (score < 30) {
    delta = 5 - Math.floor((score - 15) / 5);
  } else {
    delta = Math.max(1, 2 - Math.floor((score - 30) / 10));
  }
  
  const type = Math.random();
  let desc = "";
  const target = { ...base };

  // Randomly decide whether to increase or decrease to avoid bias
  const direction = Math.random() > 0.5 ? 1 : -1;

  if (type < 0.33) {
    // Hue difference
    target.h = (target.h + (delta * direction) + 360) % 360;
    desc = `色相 (Hue) 偏移了 ${delta}°`;
  } else if (type < 0.66) {
    // Saturation difference
    // Ensure we stay within 0-100 range
    let sDelta = delta * direction;
    if (target.s + sDelta > 100) sDelta = -delta;
    if (target.s + sDelta < 0) sDelta = delta;
    target.s += sDelta;
    desc = `饱和度 (Saturation) 差异为 ${Math.abs(sDelta)}%`;
  } else {
    // Lightness difference
    // Ensure we stay within 0-100 range
    let lDelta = delta * direction;
    if (target.l + lDelta > 90) lDelta = -delta; // Avoid pure white
    if (target.l + lDelta < 10) lDelta = delta; // Avoid pure black
    target.l += lDelta;
    desc = `亮度 (Lightness) 差异为 ${Math.abs(lDelta)}%`;
  }

  return { color: target, desc };
};

export const colorToCss = (c: Color): string => {
  return `hsl(${c.h}, ${c.s}%, ${c.l}%)`;
};
