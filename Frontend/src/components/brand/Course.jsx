import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

// Fractions of the map, in reading direction
const CONTROLS = [
  { x: 0.13, y: 0.7 },
  { x: 0.38, y: 0.32 },
  { x: 0.64, y: 0.64 },
  { x: 0.87, y: 0.3 },
];
const SLIM_CONTROLS = [0.1, 0.37, 0.63, 0.9].map((x) => ({ x, y: 0.3 }));
const SLIM_RADIUS = 9;
const RADIUS = 15;
const SMALL_RADIUS = 11;
const SMALL_WIDTH = 420;

/**
 * The broadcast's progress, drawn as an orienteering course: a start triangle,
 * two controls and a finish. `reached` is the last point reached, from 0; it is
 * -1 when the start comes next, and NOT_RUN for a course nobody is on.
 *
 * Legs draw themselves as `reached` changes. To see that on first appearance
 * as well, say where it was in `from`.
 */
export function Course({
  reached: target,
  from = target,
  labels,
  slim = false,
  className,
}) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  const { dir } = useI18n();
  const [started, setStarted] = useState(false);
  const reached = started ? target : from;
  const controls = slim ? SLIM_CONTROLS : CONTROLS;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // Nothing to draw while hidden
      setSize(width && height ? { width, height } : null);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Once the first state has been painted, so the change to it can be seen
  const measured = Boolean(size);
  useEffect(() => {
    if (!measured) return undefined;
    const timer = setTimeout(() => setStarted(true), 100);
    return () => clearTimeout(timer);
  }, [measured]);

  const small = slim || (size && size.width < SMALL_WIDTH);
  let radius = small ? SMALL_RADIUS : RADIUS;
  if (slim) radius = SLIM_RADIUS;
  const points =
    size &&
    controls.map(({ x, y }) => ({
      x: (dir === "rtl" ? 1 - x : x) * size.width,
      y: y * size.height,
    }));

  const legs = points?.slice(1).map((to, index) => {
    const from = points[index];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const ux = (to.x - from.x) / length;
    const uy = (to.y - from.y) / length;
    const gap = radius + 3;
    return `M${from.x + ux * gap} ${from.y + uy * gap}L${to.x - ux * gap} ${to.y - uy * gap}`;
  });

  return (
    <div
      ref={ref}
      className={cn(slim ? "h-16" : "absolute inset-0", className)}
    >
      {points && (
        <svg
          width={size.width}
          height={size.height}
          className={cn(
            "course block",
            slim ? "course-slim" : small && "course-small",
          )}
          aria-hidden="true"
        >
          {legs.map((d, index) => (
            <g key={index}>
              <path d={d} className="course-halo" />
              <path d={d} className="course-ahead" />
              <path
                d={d}
                pathLength="1"
                className="course-run"
                data-run={index < reached}
              />
            </g>
          ))}
          {points.map((point, index) => (
            <g
              key={index}
              transform={`translate(${point.x} ${point.y})`}
              className="course-control"
              data-state={
                index <= reached
                  ? "reached"
                  : index === reached + 1
                    ? "next"
                    : "ahead"
              }
            >
              {index === 0 ? (
                <path
                  d={`M0 ${-radius * 1.15}L${radius} ${radius * 0.65}H${-radius}Z`}
                />
              ) : (
                <circle r={radius} />
              )}
              {index === points.length - 1 && (
                <circle r={radius * (slim ? 0.45 : 0.58)} />
              )}
              {index > 0 && index < points.length - 1 && (
                <circle r={radius * 0.3} className="course-punch" />
              )}
              <text
                // On the outer side, clear of the legs
                y={
                  !slim && controls[index].y < 0.5
                    ? -radius - (small ? 9 : 12)
                    : radius + (small ? 18 : 24)
                }
                textAnchor="middle"
                className={small ? "text-sm" : "text-lg"}
              >
                {labels[index]}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
