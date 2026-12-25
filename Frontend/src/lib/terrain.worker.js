import { drawTerrain } from "@/lib/terrain";

// Away from the page, which a large map would freeze for a moment
self.onmessage = ({ data: options }) => {
  const canvas = new OffscreenCanvas(1, 1);
  drawTerrain(canvas, options);
  const bitmap = canvas.transferToImageBitmap();
  self.postMessage(bitmap, [bitmap]);
};
