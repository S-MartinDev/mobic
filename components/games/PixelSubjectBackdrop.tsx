"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";

type Palette = Record<string, string>;
type SceneKey = "biology" | "chemistry" | "mathematics" | "physics" | "furthermaths" | "computerscience" | "economics";
type BackdropKey = SceneKey | "day" | "night";

/* ---------- Canvas helpers ---------- */

interface PixelScene {
  paintBase: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrap(value: number, span: number): number {
  return ((value % span) + span) % span;
}

function makeSprite(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  return canvas;
}

function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function pixelRows(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, palette: Palette): void {
  rows.forEach((row, rowIndex) => {
    Array.from(row).forEach((cell, column) => {
      if (palette[cell]) block(ctx, x + column, y + rowIndex, 1, 1, palette[cell]);
    });
  });
}

function pixelLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  size: number,
  color: string,
): void {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i += 1) {
    const x = x1 + ((x2 - x1) * i) / steps;
    const y = y1 + ((y2 - y1) * i) / steps;
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
  }
}

function pixelDisc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  for (let row = -radius; row <= radius; row += 1) {
    const half = Math.floor(Math.sqrt(radius * radius - row * row));
    block(ctx, x - half, y + row, half * 2 + 1, 1, color);
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function paintDitherGradient(ctx: CanvasRenderingContext2D, width: number, height: number, colors: string[]): void {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rgb = colors.map(hexToRgb);
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    const position = (y / Math.max(1, height - 1)) * (rgb.length - 1);
    const band = Math.min(rgb.length - 2, Math.floor(position));
    // Hold each band flat, then dither only through the last 40% into the next one.
    const blend = Math.max(0, (position - band - 0.6) / 0.4);
    for (let x = 0; x < width; x += 1) {
      const threshold = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const color = rgb[blend > threshold ? band + 1 : band];
      const offset = (y * width + x) * 4;
      image.data[offset] = color[0];
      image.data[offset + 1] = color[1];
      image.data[offset + 2] = color[2];
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

function paintGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  minor: string,
  major: string,
): void {
  for (let x = 0; x < width; x += step) block(ctx, x, 0, 1, height, x % (step * 5) === 0 ? major : minor);
  for (let y = 0; y < height; y += step) block(ctx, 0, y, width, 1, y % (step * 5) === 0 ? major : minor);
}

/* ---------- Menu landscape scene ---------- */

function isDaytime(): boolean {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 19;
}

function createLandscapeScene(night: boolean): PixelScene {
  const random = seededRandom(night ? 1969 : 600);
  const stars = Array.from({ length: 120 }, () => ({
    x: random(),
    y: random() * 0.68,
    rate: 0.6 + random() * 1.8,
    phase: random() * Math.PI * 2,
    big: random() > 0.9,
  }));
  const clouds = Array.from({ length: 5 }, (_, i) => ({
    x: random(),
    y: 0.07 + i * 0.075,
    speed: 2 + random() * 3,
    width: 22 + Math.floor(random() * 22),
  }));
  const birds = Array.from({ length: 9 }, () => ({
    x: random(),
    y: 0.08 + random() * 0.38,
    speed: 9 + random() * 12,
    phase: random() * 10,
    size: random() > 0.65 ? 2 : 1,
  }));
  const birdFrames = [
    ["X.....X", ".X...X.", "..XXX..", "...X..."],
    [".......", "..XXX..", ".X.X.X.", "X.....X"],
  ].map((rows) => makeSprite(7, 4, (ctx) => pixelRows(ctx, rows, 0, 0, { X: "#3b1f2b" })));
  const hills = [
    { base: 0.68, amplitude: 0.07, cycles: 1.6, phase: 0.4, day: ["#8a9a6a", "#c8c48a"], night: ["#14213f", "#27406b"] },
    { base: 0.77, amplitude: 0.06, cycles: 2.3, phase: 2.1, day: ["#4d7c46", "#86a85a"], night: ["#0c1530", "#1c2e52"] },
    { base: 0.87, amplitude: 0.045, cycles: 1.4, phase: 4.2, day: ["#235038", "#3f7a49"], night: ["#050a18", "#101c36"] },
  ];

  return {
    paintBase: (ctx, width, height) => {
      paintDitherGradient(
        ctx,
        width,
        height,
        night
          ? ["#02030a", "#050a1f", "#081231", "#0e1c45", "#172a57"]
          : ["#4f7fb5", "#8aa9c9", "#f2b8a0", "#f8a46b", "#fbbf61", "#fde39a"],
      );
      const radius = Math.max(9, Math.round(Math.min(width, height) * 0.07));
      if (night) {
        const moonX = Math.round(width * 0.84);
        const moonY = Math.round(height * 0.2);
        // Crescent: a full disc minus an offset disc.
        for (let y = -radius; y <= radius; y += 1) {
          for (let x = -radius; x <= radius; x += 1) {
            const inside = Math.hypot(x, y) <= radius;
            const shadow = Math.hypot(x - radius * 0.5, y + radius * 0.25) <= radius * 0.9;
            if (inside && !shadow) block(ctx, moonX + x, moonY + y, 1, 1, "#fef3c7");
          }
        }
      } else {
        const sunX = Math.round(width * 0.17);
        const sunY = Math.round(height * 0.65);
        pixelDisc(ctx, sunX, sunY, radius * 3, "rgba(254,240,138,0.18)");
        pixelDisc(ctx, sunX, sunY, radius * 2, "rgba(254,240,138,0.35)");
        pixelDisc(ctx, sunX, sunY, Math.round(radius * 1.4), "#fef08a");
      }
      for (const hill of hills) {
        const [fill, rim] = night ? hill.night : hill.day;
        for (let x = 0; x < width; x += 1) {
          const angle = (x / width) * Math.PI * 2 * hill.cycles;
          const wave = 0.7 * Math.sin(angle + hill.phase) + 0.3 * Math.sin(angle * 2.7 + hill.phase * 1.7);
          const y = Math.round(height * (hill.base + hill.amplitude * wave));
          block(ctx, x, y, 1, height - y, fill);
          block(ctx, x, y, 1, 2, rim);
        }
      }
      // Small pine trees along the foot of the nearest hill.
      const treeRandom = seededRandom(77);
      for (let x = 6; x < width; x += 11 + Math.floor(treeRandom() * 24)) {
        const y = Math.round(height * (0.93 + treeRandom() * 0.05));
        for (let tier = 0; tier < 8; tier += 1) {
          const half = Math.floor(tier / 2) + (tier % 2);
          block(ctx, x - half, y + tier, half * 2 + 1, 1, night ? "#02050d" : "#143524");
        }
        block(ctx, x, y + 8, 1, 3, night ? "#02050d" : "#3f2a1d");
      }
    },
    draw: (ctx, width, height, time) => {
      if (night) {
        for (const star of stars) {
          ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(time * star.rate + star.phase));
          const x = star.x * width;
          const y = star.y * height;
          // Keep the sky around the moon clear.
          if (Math.hypot(x - width * 0.84, y - height * 0.2) < Math.min(width, height) * 0.12) continue;
          block(ctx, x, y, 1, 1, "#f8fafc");
          if (star.big) {
            block(ctx, x - 1, y, 3, 1, "#bae6fd");
            block(ctx, x, y - 1, 1, 3, "#bae6fd");
          }
        }
        ctx.globalAlpha = 1;
        const shot = time % 7;
        if (shot < 0.8) {
          const x = width * 0.15 + shot * width * 0.3;
          const y = height * 0.08 + shot * height * 0.12;
          pixelLine(ctx, x - 14, y - 6, x, y, 1, "#93c5fd");
          block(ctx, x, y, 2, 2, "#ffffff");
        }
        return;
      }
      for (const cloud of clouds) {
        const span = width + cloud.width * 2;
        const x = wrap(cloud.x * span + time * cloud.speed, span) - cloud.width;
        const y = cloud.y * height;
        block(ctx, x, y, cloud.width, 4, "#fff1dc");
        block(ctx, x + 5, y - 3, Math.round(cloud.width * 0.5), 3, "#fff1dc");
        block(ctx, x + 3, y + 4, cloud.width - 6, 2, "#f6c7a8");
      }
      for (const bird of birds) {
        const span = width + 40;
        const x = wrap(bird.x * span + time * bird.speed, span) - 20;
        const y = bird.y * height + Math.sin(time * 1.5 + bird.phase) * 4;
        const frame = birdFrames[Math.floor(time * 4 + bird.phase) % 2];
        ctx.drawImage(frame, Math.round(x), Math.round(y), 7 * bird.size, 4 * bird.size);
      }
    },
  };
}

/* ---------- Biology scene ---------- */

function createBiologyScene(): PixelScene {
  const random = seededRandom(1953);
  const pairs: Array<[string, string]> = [
    ["#34d399", "#fb7185"],
    ["#fbbf24", "#22d3ee"],
    ["#fb7185", "#34d399"],
    ["#22d3ee", "#fbbf24"],
  ];
  const helices = Array.from({ length: 6 }, (_, i) => ({
    x: (i + 0.2 + random() * 0.6) / 6,
    y: random(),
    rungs: 14 + Math.floor(random() * 10),
    amplitude: 8 + random() * 7,
    rise: 4 + random() * 7,
    spin: 0.8 + random() * 0.9,
    phase: random() * Math.PI * 2,
    alpha: i % 2 === 0 ? 0.95 : 0.6,
  }));
  const ribosome = makeSprite(11, 11, (ctx) => {
    pixelRows(
      ctx,
      [
        "...DDDDD...",
        "..DPPPPPD..",
        ".DPLLPPPPD.",
        ".DPLPPPPPD.",
        "..DPPPPPD..",
        "...DDDDD...",
        ".DDDDDDDDD.",
        "DPPLPPPPPPD",
        "DPPPPPPPPPD",
        ".DPPPPPPPD.",
        "..DDDDDDD..",
      ],
      0,
      0,
      { D: "#5b21b6", P: "#a78bfa", L: "#ede9fe" },
    );
  });
  const vesicle = makeSprite(31, 31, (ctx) => {
    for (let i = 0; i < 26; i += 1) {
      const angle = (i / 26) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      pixelLine(ctx, 15 + cos * 12, 15 + sin * 12, 15 + cos * 9, 15 + sin * 9, 1, "#bae6fd");
      block(ctx, 14 + cos * 13, 14 + sin * 13, 2, 2, "#fda4af");
      block(ctx, 14.5 + cos * 7.5, 14.5 + sin * 7.5, 1, 1, "#fda4af");
    }
  });
  const floaters = Array.from({ length: 22 }, (_, i) => ({
    sprite: i % 4 === 0 ? vesicle : ribosome,
    x: random(),
    y: random(),
    rise: 3 + random() * 8,
    sway: 2 + random() * 6,
    phase: random() * Math.PI * 2,
  }));

  return {
    paintBase: (ctx, width, height) => {
      paintDitherGradient(ctx, width, height, ["#0c4a6e", "#075985", "#0369a1", "#0284c7", "#0ea5e9", "#38bdf8"]);
    },
    draw: (ctx, width, height, time) => {
      ctx.globalAlpha = 0.7;
      for (const item of floaters) {
        const span = height + 40;
        const y = wrap(item.y * span - time * item.rise, span) - 35;
        const x = item.x * width + Math.sin(time * 0.6 + item.phase) * item.sway;
        ctx.drawImage(item.sprite, Math.round(x), Math.round(y));
      }
      for (const helix of helices) {
        const length = helix.rungs * 6;
        const span = height + length;
        const top = wrap(helix.y * span - time * helix.rise, span) - length;
        const centre = helix.x * width;
        for (let k = 0; k < helix.rungs; k += 1) {
          const angle = helix.phase + k * 0.48 + time * helix.spin;
          const offset = Math.sin(angle) * helix.amplitude;
          const depth = Math.cos(angle);
          const y = top + k * 6;
          const left = centre + offset;
          const right = centre - offset;
          const [first, second] = pairs[k % pairs.length];
          ctx.globalAlpha = helix.alpha * 0.85;
          pixelLine(ctx, left, y, centre, y, 2, first);
          pixelLine(ctx, centre, y, right, y, 2, second);
          // Backbone beads: the nearer strand is larger and brighter.
          ctx.globalAlpha = helix.alpha;
          const leftSize = depth > 0 ? 4 : 3;
          const rightSize = depth > 0 ? 3 : 4;
          block(ctx, left - leftSize / 2, y - leftSize / 2, leftSize, leftSize, depth > 0 ? "#f0f9ff" : "#7dd3fc");
          block(ctx, right - rightSize / 2, y - rightSize / 2, rightSize, rightSize, depth > 0 ? "#7dd3fc" : "#f0f9ff");
          pixelLine(ctx, left, y, centre + Math.sin(angle + 0.48) * helix.amplitude, y + 6, 1, "#e0f2fe");
          pixelLine(ctx, right, y, centre - Math.sin(angle + 0.48) * helix.amplitude, y + 6, 1, "#e0f2fe");
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ---------- Chemistry scene ---------- */

type ElementKey = "O" | "C" | "H" | "N" | "Cl";

interface Atom {
  element: ElementKey;
  x: number;
  y: number;
  z: number;
}

interface Molecule {
  atoms: Atom[];
  bonds: Array<[number, number, 1 | 2]>;
  planar: boolean;
}

const ELEMENTS: Record<ElementKey, { radius: number; colors: [string, string, string, string] }> = {
  O: { radius: 6, colors: ["#fecdd3", "#f43f5e", "#be123c", "#4c0519"] },
  C: { radius: 6, colors: ["#9ca3af", "#4b5563", "#374151", "#111827"] },
  H: { radius: 4, colors: ["#ffffff", "#f1f5f9", "#94a3b8", "#475569"] },
  N: { radius: 6, colors: ["#bae6fd", "#0ea5e9", "#0369a1", "#082f49"] },
  Cl: { radius: 7, colors: ["#a7f3d0", "#10b981", "#047857", "#022c22"] },
};

function atom(element: ElementKey, x: number, y: number, z = 0): Atom {
  return { element, x, y, z };
}

function buildMolecules(): Molecule[] {
  const ring = (i: number, radius: number, element: ElementKey) => {
    const angle = (i / 6) * Math.PI * 2;
    return atom(element, Math.cos(angle) * radius, Math.sin(angle) * radius);
  };
  const benzene: Molecule = {
    atoms: [
      ...Array.from({ length: 6 }, (_, i) => ring(i, 17, "C")),
      ...Array.from({ length: 6 }, (_, i) => ring(i, 30, "H")),
    ],
    bonds: [
      ...Array.from({ length: 6 }, (_, i): [number, number, 1 | 2] => [i, (i + 1) % 6, i % 2 === 0 ? 2 : 1]),
      ...Array.from({ length: 6 }, (_, i): [number, number, 1 | 2] => [i, i + 6, 1]),
    ],
    planar: true,
  };
  // H-O-H drawn with a 104.5 degree bond angle.
  const water: Molecule = {
    atoms: [atom("O", 0, -5), atom("H", -13, 5), atom("H", 13, 5)],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
    ],
    planar: false,
  };
  const tetrahedron = (centre: ElementKey, corners: ElementKey[]): Molecule => {
    const points: Array<[number, number, number]> = [
      [1, 1, 1],
      [-1, -1, 1],
      [-1, 1, -1],
      [1, -1, -1],
    ];
    return {
      atoms: [atom(centre, 0, 0), ...points.map((p, i) => atom(corners[i], p[0] * 10, p[1] * 10, p[2] * 10))],
      bonds: [
        [0, 1, 1],
        [0, 2, 1],
        [0, 3, 1],
        [0, 4, 1],
      ],
      planar: false,
    };
  };
  const oxygen: Molecule = { atoms: [atom("O", -9, 0), atom("O", 9, 0)], bonds: [[0, 1, 2]], planar: false };
  const carbonDioxide: Molecule = {
    atoms: [atom("C", 0, 0), atom("O", -17, 0), atom("O", 17, 0)],
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
    planar: false,
  };
  const ammonia: Molecule = {
    atoms: [atom("N", 0, -5), atom("H", -12, 5, 6), atom("H", 12, 5, 6), atom("H", 0, 5, -13)],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
    ],
    planar: false,
  };
  return [
    benzene,
    water,
    tetrahedron("C", ["H", "H", "H", "H"]),
    oxygen,
    tetrahedron("C", ["Cl", "H", "H", "H"]),
    ammonia,
    carbonDioxide,
  ];
}

function makeAtomSprite(element: ElementKey, scale: number): HTMLCanvasElement {
  const radius = Math.max(2, Math.round(ELEMENTS[element].radius * scale));
  const [light, base, dark, edge] = ELEMENTS[element].colors;
  const size = radius * 2 + 1;
  return makeSprite(size, size, (ctx) => {
    for (let y = -radius; y <= radius; y += 1) {
      for (let x = -radius; x <= radius; x += 1) {
        const distance = Math.hypot(x, y);
        if (distance > radius + 0.3) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (distance * distance) / (radius * radius)));
        const lit = (-0.5 * x - 0.6 * y) / radius + 0.62 * nz;
        const color = distance > radius - 0.7 ? edge : lit > 0.82 ? light : lit > 0.28 ? base : dark;
        block(ctx, x + radius, y + radius, 1, 1, color);
      }
    }
  });
}

function createChemistryScene(): PixelScene {
  const random = seededRandom(1865);
  const molecules = buildMolecules();
  const depths = [
    { scale: 0.65, alpha: 0.4, speed: 2.5 },
    { scale: 0.9, alpha: 0.7, speed: 4.5 },
    { scale: 1.2, alpha: 0.95, speed: 7 },
  ];
  const instances = Array.from({ length: 15 }, (_, i) => ({
    molecule: molecules[i % molecules.length],
    depth: i % 3,
    x: random(),
    y: random(),
    drift: random() - 0.5,
    spin: (0.25 + random() * 0.45) * (i % 2 === 0 ? 1 : -1),
    phase: random() * Math.PI * 2,
  })).sort((a, b) => a.depth - b.depth);
  const cache = new Map<string, HTMLCanvasElement>();
  const spriteFor = (element: ElementKey, scale: number) => {
    const key = `${element}-${scale}`;
    let sprite = cache.get(key);
    if (!sprite) {
      sprite = makeAtomSprite(element, scale);
      cache.set(key, sprite);
    }
    return sprite;
  };

  return {
    paintBase: (ctx, width, height) => {
      paintDitherGradient(ctx, width, height, ["#060d1f", "#081228", "#09162f", "#0b1938"]);
      paintGrid(ctx, width, height, 16, "rgba(56,189,248,0.07)", "rgba(56,189,248,0.16)");
    },
    draw: (ctx, width, height, time) => {
      for (const item of instances) {
        const { scale, alpha, speed } = depths[item.depth];
        const margin = 45;
        const centreX = wrap(item.x * (width + margin * 2) + time * item.drift * speed, width + margin * 2) - margin;
        const centreY = wrap(item.y * (height + margin * 2) - time * speed * 0.6, height + margin * 2) - margin;
        const turn = item.phase + time * item.spin;
        const tilt = item.molecule.planar ? Math.sin(turn * 0.5) * 0.7 : turn * 0.45;
        const projected = item.molecule.atoms.map((a) => {
          // Planar rings spin in their own plane; other molecules tumble about the vertical axis.
          const angle = item.molecule.planar ? turn : turn * 0.8;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const x1 = item.molecule.planar ? a.x * cos - a.y * sin : a.x * cos + a.z * sin;
          const y1 = item.molecule.planar ? a.x * sin + a.y * cos : a.y;
          const z1 = item.molecule.planar ? a.z : a.z * cos - a.x * sin;
          const y2 = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
          const z2 = y1 * Math.sin(tilt) + z1 * Math.cos(tilt);
          return { element: a.element, x: centreX + x1 * scale, y: centreY + y2 * scale, z: z2 };
        });
        ctx.globalAlpha = alpha;
        const parts: Array<{ z: number; paint: () => void }> = [];
        for (const [from, to, order] of item.molecule.bonds) {
          const a = projected[from];
          const b = projected[to];
          const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const offsetX = (-(b.y - a.y) / length) * 2.4 * scale;
          const offsetY = ((b.x - a.x) / length) * 2.4 * scale;
          const offsets = order === 2 ? [-1, 1] : [0];
          parts.push({
            z: (a.z + b.z) / 2 - 0.5,
            paint: () => {
              for (const side of offsets) {
                const dx = offsetX * side;
                const dy = offsetY * side;
                pixelLine(ctx, a.x + dx, a.y + dy, b.x + dx, b.y + dy, item.depth === 0 ? 1 : 2, "#94a3b8");
              }
            },
          });
        }
        for (const point of projected) {
          const sprite = spriteFor(point.element, scale);
          parts.push({
            z: point.z,
            paint: () => {
              ctx.drawImage(sprite, Math.round(point.x - sprite.width / 2), Math.round(point.y - sprite.height / 2));
            },
          });
        }
        parts.sort((a, b) => a.z - b.z).forEach((part) => part.paint());
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ---------- Mathematics scene ---------- */

function makeRuler(): HTMLCanvasElement {
  return makeSprite(122, 18, (ctx) => {
    block(ctx, 0, 0, 122, 18, "#a16207");
    block(ctx, 1, 1, 120, 16, "#facc15");
    block(ctx, 1, 1, 120, 1, "#fef08a");
    for (let i = 0; i <= 38; i += 1) {
      const tall = i % 5 === 0;
      block(ctx, 4 + i * 3, 1, 1, tall ? 8 : 4, "#422006");
      if (tall) block(ctx, 3 + i * 3, 11, 3, 2, "#713f12");
    }
  });
}

function makeProtractor(): HTMLCanvasElement {
  return makeSprite(73, 40, (ctx) => {
    for (let y = 0; y <= 36; y += 1) {
      for (let x = 0; x <= 72; x += 1) {
        const distance = Math.hypot(x - 36, y - 36);
        if (distance > 36) continue;
        const rim = distance > 34.4 || (distance > 12 && distance < 13.4);
        block(ctx, x, y, 1, 1, rim ? "#67e8f9" : "rgba(34,211,238,0.2)");
      }
    }
    block(ctx, 0, 36, 73, 2, "#22d3ee");
    for (let degrees = 0; degrees <= 180; degrees += 10) {
      const angle = (degrees * Math.PI) / 180;
      const inner = degrees % 30 === 0 ? 26 : 30;
      pixelLine(
        ctx,
        36 + Math.cos(angle) * inner,
        36 - Math.sin(angle) * inner,
        36 + Math.cos(angle) * 34,
        36 - Math.sin(angle) * 34,
        1,
        "#cffafe",
      );
    }
    block(ctx, 35, 33, 3, 3, "#f8fafc");
  });
}

function makeCalculator(): HTMLCanvasElement {
  return makeSprite(32, 44, (ctx) => {
    block(ctx, 1, 0, 30, 44, "#64748b");
    block(ctx, 0, 1, 32, 42, "#64748b");
    block(ctx, 2, 2, 28, 40, "#1e293b");
    block(ctx, 4, 4, 24, 10, "#86efac");
    pixelRows(ctx, ["XXX...X.X.XXX", "..X...X.X...X", "XXX...XXX..XX", "..X.....X...X", "XXX.X...X.XXX"], 12, 6, {
      X: "#14532d",
    });
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const color = column === 3 ? "#f59e0b" : row === 0 ? "#fb7185" : "#cbd5e1";
        block(ctx, 4 + column * 6, 17 + row * 6, 5, 4, color);
        block(ctx, 4 + column * 6, 21 + row * 6, 5, 1, "#020617");
      }
    }
  });
}

function makePencil(): HTMLCanvasElement {
  return makeSprite(96, 11, (ctx) => {
    block(ctx, 0, 1, 11, 9, "#f9a8d4");
    block(ctx, 0, 8, 11, 2, "#db2777");
    block(ctx, 11, 0, 8, 11, "#cbd5e1");
    block(ctx, 13, 0, 1, 11, "#64748b");
    block(ctx, 16, 0, 1, 11, "#64748b");
    block(ctx, 19, 0, 58, 11, "#facc15");
    block(ctx, 19, 0, 58, 2, "#fef08a");
    block(ctx, 19, 8, 58, 3, "#ca8a04");
    pixelRows(ctx, ["X.X.XX.", "X.X.X.X", "XXX.XX.", "X.X.X.X", "X.X.XX."], 40, 3, { X: "#1c1917" });
    for (let i = 0; i < 18; i += 1) {
      const half = Math.max(0, Math.round(5 * (1 - i / 17)));
      block(ctx, 77 + i, 5 - half, 1, half * 2 + 1, i < 12 ? "#fdba74" : "#475569");
    }
  });
}

function createMathScene(): PixelScene {
  const random = seededRandom(314159);
  const sprites = [makeRuler(), makeProtractor(), makeCalculator(), makePencil()];
  const items = Array.from({ length: 8 }, (_, i) => ({
    sprite: sprites[i % sprites.length],
    x: (i % 4) / 4 + random() * 0.18,
    y: random(),
    rise: 3 + random() * 5,
    angle: (random() - 0.5) * 1.2,
    phase: random() * Math.PI * 2,
  }));
  return {
    paintBase: (ctx, width, height) => {
      block(ctx, 0, 0, width, height, "#050507");
      paintGrid(ctx, width, height, 12, "rgba(51,65,85,0.28)", "rgba(71,85,105,0.5)");
    },
    draw: (ctx, width, height, time) => {
      ctx.globalAlpha = 0.88;
      for (const item of items) {
        const span = height + 140;
        const y = wrap(item.y * span - time * item.rise, span) - 70;
        const x = item.x * width + Math.sin(time * 0.35 + item.phase) * 7;
        const step = Math.PI / 48;
        const angle = Math.round((item.angle + Math.sin(time * 0.25 + item.phase) * 0.35) / step) * step;
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.rotate(angle);
        ctx.drawImage(item.sprite, -Math.floor(item.sprite.width / 2), -Math.floor(item.sprite.height / 2));
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

const MATH_GLYPHS: ReadonlyArray<{ tex: string; x: number; y: number; size: number; tone: string }> = [
  { tex: "e^{i\\pi} + 1 = 0", x: 4, y: 0.08, size: 24, tone: "text-amber-200" },
  { tex: "\\int_a^b f(x)\\,\\mathrm{d}x", x: 72, y: 0.16, size: 22, tone: "text-cyan-200" },
  { tex: "\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}", x: 8, y: 0.52, size: 20, tone: "text-slate-300" },
  { tex: "\\nabla \\times \\mathbf{E}", x: 80, y: 0.62, size: 24, tone: "text-amber-200" },
  { tex: "\\mathcal{L}", x: 30, y: 0.32, size: 34, tone: "text-cyan-200" },
  { tex: "\\mathcal{F}", x: 62, y: 0.84, size: 32, tone: "text-slate-300" },
  { tex: "\\mathbb{R}", x: 90, y: 0.38, size: 30, tone: "text-amber-200" },
  { tex: "\\mathbb{C}", x: 18, y: 0.76, size: 30, tone: "text-cyan-200" },
  { tex: "\\Sigma", x: 48, y: 0.04, size: 32, tone: "text-slate-300" },
  { tex: "\\Omega", x: 3, y: 0.92, size: 28, tone: "text-amber-200" },
  { tex: "\\Delta", x: 55, y: 0.46, size: 28, tone: "text-cyan-200" },
  { tex: "\\lambda", x: 40, y: 0.68, size: 28, tone: "text-slate-300" },
  { tex: "\\theta", x: 93, y: 0.9, size: 28, tone: "text-cyan-200" },
  { tex: "\\varphi", x: 70, y: 0.55, size: 28, tone: "text-amber-200" },
  { tex: "\\pi", x: 22, y: 0.2, size: 30, tone: "text-slate-300" },
];

function createMarketScene(): PixelScene {
  const note = makeSprite(32, 18, ctx => {
    block(ctx, 0, 0, 32, 18, "#065f46");
    block(ctx, 1, 1, 30, 16, "#86efac");
    block(ctx, 3, 3, 26, 12, "#059669");
    for (const x of [4, 27]) for (const y of [4, 13]) pixelDisc(ctx, x, y, 2, "#bbf7d0");
    pixelDisc(ctx, 16, 9, 7, "#d1fae5");
    pixelRows(ctx, [".XXX.", "X...X", "X....", "XXXX.", "X....", "X....", "XXXXX"], 14, 6, { X: "#047857" });
  });
  const coin = makeSprite(17, 18, ctx => {
    pixelDisc(ctx, 8, 9, 8, "#b45309");
    pixelDisc(ctx, 8, 8, 8, "#fef08a");
    pixelDisc(ctx, 8, 8, 6, "#fbbf24");
    pixelRows(ctx, ["..X..", ".XXXX", "X.X..", ".XXX.", "..X.X", "XXXX.", "..X.."], 6, 5, { X: "#92400e" });
    block(ctx, 3, 4, 3, 1, "#fff");
  });
  const rand = seededRandom(1987);
  const prices = Array.from({ length: 48 }, (_, i) => Math.sin(i * Math.PI / 12) * .16 + (rand() - .5) * .15);
  return {
    paintBase(ctx, w, h) {
      paintDitherGradient(ctx, w, h, ["#09244e", "#115383", "#087f8c"]);
      paintGrid(ctx, w, h, 14, "#ffffff0a", "#ffffff15");
    },
    draw(ctx, w, h, time) {
      for (let i = 0; i <= Math.ceil(w / 14) + 1; i++) {
        const n = (i + Math.floor(time / 5)) % prices.length;
        const x = Math.round(i * 14 - (time % 5) * 2.8);
        const a = Math.round(h * (.5 + prices[n]));
        const b = Math.round(h * (.5 + prices[(n + 1) % prices.length]));
        const ink = b < a ? "#42ffc5" : "#ff8195";
        block(ctx, x, Math.min(a,b) - 7, 1, Math.abs(a-b) + 14, ink);
        block(ctx, x-3, Math.min(a,b), 7, Math.max(2, Math.abs(a-b)), ink);
        pixelLine(ctx, x, a * .6 + h * .44, x+14, b * .6 + h * .44, 1, "#ffd96a");
      }
      for (let i = 0; i < Math.ceil(w / 32); i++) {
        const sprite = i % 3 ? coin : note;
        ctx.save();
        ctx.translate(Math.round(18 + i * 32 + 6 * Math.sin(time * .4 + i)), Math.round(wrap(i * .382 * (h+52) - time * (4 + i%4), h+52) - 26));
        ctx.rotate(Math.sin(time * .3 + i * 4) * .48);
        ctx.drawImage(sprite, -Math.floor(sprite.width / 2), -9);
        ctx.restore();
      }
    },
  };
}

function createCodeScene(): PixelScene {
  const programs = [
    ["def search(a, x):", "  lo, hi = 0, len(a)", "  while lo < hi:", "    m = (lo+hi)//2", "    if a[m] < x:", "      lo = m+1", "    else:", "      hi = m", "  return lo"],
    ["class Stack:", "  def push(self,x):", "    self.a += [x]", "", "  def pop(self):", "    if self.a:", "      x = self.a[-1]", "      del self.a[-1]", "      return x"],
    ["def gcd(a, b):", "  while b:", "    a, b = b, a % b", "  return a", "", "for i in range(8):", "  x = 1 << i", "  print(bin(x))", "# 0xFF"],
  ];
  return {
    paintBase: (ctx, w, h) => block(ctx, 0, 0, w, h, "#010503"),
    draw(ctx, w, h, t) {
      ctx.font = "7px monospace";
      for (let col = 0; col * 88 < w; col++) {
        const offset = Math.floor(t * (2 + col % 3) + col * 69);
        for (let row = 0; row * 120 < h + 120; row++) {
          const y = row * 120 - offset % 120;
          programs[(row + col + Math.floor(offset/120)) % programs.length].forEach((line, i) => {
            ctx.fillStyle = i === 0 || i === 8 ? "#37cf7b" : "#127747";
            ctx.fillText(line, 5 + col * 88, y + i * 11);
          });
          ctx.fillStyle = "#0b4629";
          ctx.fillText("0100 1101 1010 0110", 5 + col * 88, y + 104);
        }
      }
    },
  };
}

function createScene(key: BackdropKey): PixelScene {
  if (key === "day" || key === "night") return createLandscapeScene(key === "night");
  if (key === "biology") return createBiologyScene();
  if (key === "chemistry" || key === "physics") return createChemistryScene();
  if (key === "economics") return createMarketScene();
  if (key === "computerscience") return createCodeScene();
  return createMathScene();
}

export const PixelSubjectBackdrop = memo(function PixelSubjectBackdrop({
  subject,
  intensity,
  isMenu,
  className,
}: {
  subject: string;
  intensity: number;
  isMenu: boolean;
  className: string;
}) {
  const [daytime, setDaytime] = useState(isDaytime);
  const sceneKey: BackdropKey = isMenu ? (daytime ? "day" : "night") : subject as SceneKey;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glyphRefs = useRef<Array<HTMLDivElement | null>>([]);
  const intensityRef = useRef(intensity);
  const clockRef = useRef(0);
  const glyphHtml = useMemo(() => MATH_GLYPHS.map((glyph) => katex.renderToString(glyph.tex)), []);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  // Re-check the local clock so the menu changes over at 06:00 and 19:00.
  useEffect(() => {
    if (!isMenu) return;
    const check = () => setDaytime(isDaytime());
    check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [isMenu]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scene = createScene(sceneKey);
    const base = document.createElement("canvas");
    let viewHeight = canvas.clientHeight;
    let speed = 1;
    let previous = performance.now();
    let frame = 0;

    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;
    const redraw = () => {
      cancelAnimationFrame(frame);
      if (html.dataset.theme !== "contrast" && !document.hidden) frame = requestAnimationFrame(render);
    };
    const resize = () => {
      const pixel = canvas.clientWidth < 640 ? 2 : 3;
      const width = Math.max(1, Math.ceil(canvas.clientWidth / pixel));
      const height = Math.max(1, Math.ceil(canvas.clientHeight / pixel));
      viewHeight = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
      base.width = width;
      base.height = height;
      const baseContext = base.getContext("2d");
      if (baseContext) scene.paintBase(baseContext, width, height);
      ctx.imageSmoothingEnabled = false;
      redraw();
    };

    const render = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      // The app-wide Animation setting (Settings) is mirrored on <html>; "reduce" freezes the scene completely.
      const reducedMotion = preference.matches || html.dataset.motion === "reduce";
      const target = (1 + (intensityRef.current - 1) * 0.45) * (reducedMotion ? 0 : 1);
      speed = reducedMotion ? 0 : speed + (target - speed) * Math.min(1, delta * 3);
      clockRef.current += delta * speed;
      const time = clockRef.current;
      ctx.drawImage(base, 0, 0);
      scene.draw(ctx, canvas.width, canvas.height, time);
      if ((sceneKey === "mathematics" || sceneKey === "furthermaths")) {
        const span = viewHeight + 100;
        MATH_GLYPHS.forEach((glyph, index) => {
          const node = glyphRefs.current[index];
          if (!node) return;
          const y = wrap(glyph.y * span - time * (9 + (index % 5) * 3), span) - 70;
          node.style.transform = `translate3d(0, ${Math.round(y)}px, 0)`;
        });
      }
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const settings = new MutationObserver(redraw);
    settings.observe(html, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });
    preference.addEventListener("change", redraw);
    document.addEventListener("visibilitychange", redraw);
    return () => {
      settings.disconnect();
      preference.removeEventListener("change", redraw);
      document.removeEventListener("visibilitychange", redraw);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [sceneKey]);

  // Inline positioning keeps this layer out of document flow even if a utility class is not generated.
  return (
    <div
      className={`${className} blitz-art overflow-hidden`}
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated" }}
      />
      {(sceneKey === "mathematics" || sceneKey === "furthermaths") &&
        MATH_GLYPHS.map((glyph, index) => (
          <div
            key={glyph.tex}
            ref={(node) => {
              glyphRefs.current[index] = node;
            }}
            className={`absolute top-0 whitespace-nowrap opacity-70 ${glyph.tone}`}
            style={{ position: "absolute", top: 0, left: `${glyph.x}%`, fontSize: glyph.size }}
            dangerouslySetInnerHTML={{ __html: glyphHtml[index] }}
          />
        ))}
    </div>
  );
});
