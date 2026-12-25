import { drawTerrain } from "@/lib/terrain";

const canUseWorker =
  typeof Worker !== "undefined" &&
  typeof OffscreenCanvas !== "undefined" &&
  typeof ImageBitmapRenderingContext !== "undefined";

let worker;
let current = null;
// Kept here rather than in the worker, so abandoned maps are never drawn
const queue = [];

const next = () => {
  current = queue.shift() ?? null;
  if (current) worker.postMessage(current.options);
};

const getWorker = () => {
  if (!worker) {
    worker = new Worker(new URL("./terrain.worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data: bitmap }) => {
      const { canvas, abandoned } = current;
      if (!abandoned) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("bitmaprenderer").transferFromImageBitmap(bitmap);
      }
      bitmap.close();
      next();
    };
  }
  return worker;
};

/**
 * Paint a map on a canvas, in the background where the browser can. Returns a
 * function that abandons it, leaving the canvas as it was.
 */
export function paintTerrain(canvas, options) {
  if (!canUseWorker) {
    drawTerrain(canvas, options);
    return () => {};
  }

  const job = { canvas, options, abandoned: false };
  getWorker();
  queue.push(job);
  if (!current) next();

  return () => {
    job.abandoned = true;
    const index = queue.indexOf(job);
    if (index >= 0) queue.splice(index, 1);
  };
}
