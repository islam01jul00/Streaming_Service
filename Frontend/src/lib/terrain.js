/**
 * Draws a piece of orienteering map: contours, vegetation, marsh and paths. The
 * same seed always gives the same place, so a stream keeps its own terrain.
 */

const LIGHT = {
  ground: [255, 255, 255],
  thicket: [168, 196, 124],
  open: [250, 204, 84],
  water: [120, 184, 226],
  contour: "#b5713f",
  path: "#2a2433",
};

const NIGHT = {
  ground: [27, 21, 37],
  thicket: [52, 74, 47],
  open: [104, 82, 32],
  water: [52, 92, 124],
  contour: "#7d553c",
  path: "#8f84a3",
};

const GRID_STEP = 5;
const CONTOUR_INTERVAL = 0.036;
// Every fifth contour is drawn heavier, as on a printed map
const INDEX_CONTOUR = 5;
const MARSH_LINE_SPACING = 5;
const SCREEN_SPACING = 6;

function hashSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

function lattice(x, y, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;

function noise(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = fade(x - xi);
  const v = fade(y - yi);
  return mix(
    mix(lattice(xi, yi, seed), lattice(xi + 1, yi, seed), u),
    mix(lattice(xi, yi + 1, seed), lattice(xi + 1, yi + 1, seed), u),
    v,
  );
}

function sampleField(cols, rows, step, frequency, seed, warp = 0) {
  const field = new Float32Array(cols * rows);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      let x = col * step * frequency;
      let y = row * step * frequency;
      if (warp) {
        const dx = noise(x * 1.3, y * 1.3, seed + 11) - 0.5;
        const dy = noise(x * 1.3, y * 1.3, seed + 23) - 0.5;
        x += dx * warp;
        y += dy * warp;
      }
      field[row * cols + col] =
        noise(x, y, seed) * 0.66 +
        noise(x * 2.1, y * 2.1, seed + 101) * 0.25 +
        noise(x * 4.3, y * 4.3, seed + 211) * 0.09;
    }
  }
  return field;
}

/**
 * Marching squares, joined into polylines so they can be dashed and rounded.
 */
function traceLevel(field, cols, rows, step, level) {
  const points = new Map();
  const links = new Map();

  const addPoint = (id, x, y) => {
    if (!points.has(id)) points.set(id, [x * step, y * step]);
    return id;
  };
  const link = (a, b) => {
    if (!links.has(a)) links.set(a, []);
    if (!links.has(b)) links.set(b, []);
    links.get(a).push(b);
    links.get(b).push(a);
  };

  for (let y = 0; y < rows - 1; y += 1) {
    for (let x = 0; x < cols - 1; x += 1) {
      const i = y * cols + x;
      const a = field[i];
      const b = field[i + 1];
      const c = field[i + cols + 1];
      const d = field[i + cols];
      const cut = [];
      if (a > level !== b > level)
        cut.push(addPoint(i * 2, x + (level - a) / (b - a), y));
      if (b > level !== c > level)
        cut.push(addPoint((i + 1) * 2 + 1, x + 1, y + (level - b) / (c - b)));
      if (d > level !== c > level)
        cut.push(addPoint((i + cols) * 2, x + (level - d) / (c - d), y + 1));
      if (a > level !== d > level)
        cut.push(addPoint(i * 2 + 1, x, y + (level - a) / (d - a)));

      if (cut.length === 2) link(cut[0], cut[1]);
      if (cut.length === 4) {
        link(cut[0], cut[1]);
        link(cut[2], cut[3]);
      }
    }
  }

  const visited = new Set();
  const lines = [];
  const walk = (start) => {
    const line = [points.get(start)];
    visited.add(start);
    let current = start;
    for (;;) {
      const next = links.get(current).find((id) => !visited.has(id));
      if (next === undefined) {
        if (line.length > 2 && links.get(current).includes(start)) {
          line.push(line[0]);
        }
        return line;
      }
      visited.add(next);
      line.push(points.get(next));
      current = next;
    }
  };

  // Lines that leave the map first, then the closed loops that remain
  links.forEach((next, id) => {
    if (next.length === 1 && !visited.has(id)) lines.push(walk(id));
  });
  links.forEach((_, id) => {
    if (!visited.has(id)) lines.push(walk(id));
  });
  return lines;
}

/** Thicket is printed through a screen of small, staggered dots. */
function isScreenDot(x, y) {
  const row = Math.floor(y / SCREEN_SPACING);
  const dx = ((x + (row % 2) * (SCREEN_SPACING / 2)) % SCREEN_SPACING) - 2;
  const dy = (y % SCREEN_SPACING) - 2;
  return dx * dx + dy * dy < 1.5;
}

function strokeLines(context, lines) {
  context.beginPath();
  lines.forEach((line) => {
    line.forEach(([x, y], index) =>
      index ? context.lineTo(x, y) : context.moveTo(x, y),
    );
  });
  context.stroke();
}

/**
 * How much of a pixel lies above the threshold. `slope` is how much the value
 * changes per pixel, so edges are one pixel wide however flat the land is.
 */
const coverage = (value, threshold, slope) =>
  Math.min(1, Math.max(0, (value - threshold) / Math.max(slope, 1e-6) + 0.5));

/** Change per pixel at each grid point, for `coverage`. */
function sampleSlope(field, cols, ratio) {
  const slope = new Float32Array(field.length);
  for (let i = 0; i < field.length - cols; i += 1) {
    slope[i] =
      Math.hypot(field[i + 1] - field[i], field[i + cols] - field[i]) /
      (GRID_STEP * ratio);
  }
  return slope;
}

export function drawTerrain(
  canvas,
  { seed, width, height, ratio, night, scale = 1 },
) {
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return;

  const palette = night ? NIGHT : LIGHT;
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;

  const base = hashSeed(seed) & 0xffffff;
  const cols = Math.ceil(width / GRID_STEP) + 2;
  const rows = Math.ceil(height / GRID_STEP) + 2;
  const frequency = 1 / (230 * scale);
  const elevation = sampleField(cols, rows, GRID_STEP, frequency, base, 0.9);
  const growth = sampleField(
    cols,
    rows,
    GRID_STEP,
    frequency * 1.5,
    base + 1009,
    0.6,
  );
  const clearing = sampleField(
    cols,
    rows,
    GRID_STEP,
    frequency * 1.1,
    base + 2003,
    0.6,
  );
  const tracks = sampleField(
    cols,
    rows,
    GRID_STEP,
    frequency * 0.8,
    base + 3001,
    0.5,
  );

  const elevationSlope = sampleSlope(elevation, cols, ratio);
  const clearingSlope = sampleSlope(clearing, cols, ratio);
  const growthSlope = sampleSlope(growth, cols, ratio);

  // Vegetation and water, per pixel so their edges stay crisp
  const image = context.createImageData(pixelWidth, pixelHeight);
  const { data } = image;
  for (let py = 0; py < pixelHeight; py += 1) {
    const gy = py / ratio / GRID_STEP;
    const row = Math.floor(gy);
    const v = gy - row;
    const marshLine = (py / ratio) % MARSH_LINE_SPACING < 2.6;
    for (let px = 0; px < pixelWidth; px += 1) {
      const gx = px / ratio / GRID_STEP;
      const col = Math.floor(gx);
      const u = gx - col;
      const i = row * cols + col;
      const at = (field) =>
        mix(
          mix(field[i], field[i + 1], u),
          mix(field[i + cols], field[i + cols + 1], u),
          v,
        );

      const wet = 1 - coverage(at(elevation), 0.385, elevationSlope[i]);
      const open = coverage(at(clearing), 0.625, clearingSlope[i]) * (1 - wet);
      const thick =
        coverage(at(growth), 0.585, growthSlope[i]) * (1 - wet) * (1 - open);
      const dot = isScreenDot(px / ratio, py / ratio) ? 0.62 : 1;
      const water = wet * (marshLine ? 1 : 0.22);

      const o = (py * pixelWidth + px) * 4;
      for (let channel = 0; channel < 3; channel += 1) {
        let value = palette.ground[channel];
        value = mix(value, palette.thicket[channel], thick * dot);
        value = mix(value, palette.open[channel], open);
        value = mix(value, palette.water[channel], water);
        data[o + channel] = value;
      }
      data[o + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);

  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.lineJoin = "round";
  context.lineCap = "round";

  context.strokeStyle = palette.contour;
  for (let n = 5; n * CONTOUR_INTERVAL < 0.95; n += 1) {
    const lines = traceLevel(
      elevation,
      cols,
      rows,
      GRID_STEP,
      n * CONTOUR_INTERVAL,
    );
    const isIndex = n % INDEX_CONTOUR === 0;
    context.lineWidth = isIndex ? 1.5 : 0.8;
    context.globalAlpha = isIndex ? 0.95 : 0.75;
    strokeLines(context, lines);
  }
  context.globalAlpha = 1;

  context.strokeStyle = palette.path;
  context.lineWidth = 1.6 * Math.max(scale, 0.7);
  context.lineCap = "butt";
  context.setLineDash([9 * scale, 4 * scale]);
  strokeLines(context, traceLevel(tracks, cols, rows, GRID_STEP, 0.5));
  context.lineWidth = 1;
  context.setLineDash([4 * scale, 3 * scale]);
  strokeLines(context, traceLevel(tracks, cols, rows, GRID_STEP, 0.62));
  context.setLineDash([]);

  // Boulders
  context.fillStyle = palette.path;
  const boulders = Math.round((width * height) / 14000 / scale);
  for (let n = 0; n < boulders; n += 1) {
    context.beginPath();
    context.arc(
      lattice(n, 7, base) * width,
      lattice(n, 13, base) * height,
      1.4 + lattice(n, 19, base) * 1.4,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
}

/** The same map as an image, for browsers with `OffscreenCanvas`. */
export function renderTerrain(options) {
  const canvas = new OffscreenCanvas(1, 1);
  drawTerrain(canvas, options);
  return canvas.transferToImageBitmap();
}
