import { renderTerrain } from "@/lib/terrain";

// Away from the page, which a large map would freeze for a moment
self.onmessage = ({ data: options }) => {
  const bitmap = renderTerrain(options);
  self.postMessage(bitmap, [bitmap]);
};
