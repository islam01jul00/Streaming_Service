import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/use-theme";
import { paintTerrain } from "@/lib/terrain-painter";
import { cn } from "@/lib/utils";

/**
 * The map belonging to a stream. Decorative: whatever it illustrates must also
 * be written nearby.
 */
export function Terrain({ seed, scale = 1, className }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    let frame;
    let abandon = () => {};
    let drawnSize = "";

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const size = `${width}x${height}`;
      if (!width || !height || size === drawnSize) return;
      drawnSize = size;
      abandon();
      abandon = paintTerrain(canvas, {
        seed,
        width,
        height,
        ratio: Math.min(window.devicePixelRatio || 1, 2),
        scale,
        night: theme === "dark",
      });
    };

    draw();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      abandon();
      observer.disconnect();
    };
  }, [seed, scale, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("block h-full w-full bg-background", className)}
    />
  );
}
