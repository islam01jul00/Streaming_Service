import { drawTerrain, renderTerrain } from "@/lib/terrain";

const canPaintLater =
  typeof Worker !== "undefined" &&
  typeof OffscreenCanvas !== "undefined" &&
  typeof ImageBitmapRenderingContext !== "undefined";

let worker;
let workerFailed = false;
let current = null;
// Kept here rather than in the worker, so abandoned maps are never drawn
const queue = [];

const start = (job) => {
  current = job;
  if (!job) return;
  if (!workerFailed) getWorker().postMessage(job.options);
  // One at a time, so the page can respond in between
  else setTimeout(() => finish(renderTerrain(job.options)));
};

const finish = (bitmap) => {
  const { canvas, abandoned } = current;
  if (!abandoned) {
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("bitmaprenderer").transferFromImageBitmap(bitmap);
  }
  bitmap.close();
  start(queue.shift());
};

const getWorker = () => {
  if (!worker) {
    worker = new Worker(new URL("./terrain.worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data: bitmap }) => finish(bitmap);
    // Its file did not arrive: draw on the page instead
    worker.onerror = () => {
      worker.terminate();
      workerFailed = true;
      start(current);
    };
  }
  return worker;
};

/**
 * Paint a map on a canvas, in the background where the browser can. Returns a
 * function that abandons it, leaving the canvas as it was.
 */
export function paintTerrain(canvas, options) {
  if (!canPaintLater) {
    drawTerrain(canvas, options);
    return () => {};
  }

  const job = { canvas, options, abandoned: false };
  if (current) queue.push(job);
  else start(job);

  return () => {
    job.abandoned = true;
    const index = queue.indexOf(job);
    if (index >= 0) queue.splice(index, 1);
  };
}
