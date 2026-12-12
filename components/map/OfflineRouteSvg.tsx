import { projectToSvg, routeDistanceKm } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { MapStop, RoutePoint } from "./useMapPicker";

const PIN_FILL = ["var(--action-done)", "var(--info-weather)", "var(--accent-voice)"];

type Props = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: readonly MapStop[];
  online?: boolean;
  className?: string;
};

function shorten(name: string): string {
  return name.length > 18 ? `${name.slice(0, 17)}…` : name;
}

/** Adapted route silhouette used whenever tiles or the network are unavailable. */
export function OfflineRouteSvg({
  origin,
  destination,
  stops,
  online = false,
  className,
}: Props) {
  const points: RoutePoint[] = [origin, ...stops, destination];
  const projected = projectToSvg(points, 360, 240, 34);
  const line = projected.map((point) => `${point.x},${point.y}`).join(" ");
  const km = routeDistanceKm(points);
  const aria = [origin.name, ...stops.map((stop) => stop.name), destination.name]
    .filter((name) => name.trim().length > 0);

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-surface-card",
        className,
      )}
      data-testid="offline-route-svg"
    >
      <svg
        viewBox="0 0 360 240"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        role="img"
        aria-label={`${aria.join(" → ")}, ${km} km`}
      >
        <rect width="360" height="240" fill="var(--bg-canvas)" />
        {[40, 90, 140, 190].map((x) => (
          <line
            key={`v${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="240"
            stroke="var(--border-input)"
            strokeOpacity="0.12"
          />
        ))}
        {[50, 120, 190].map((y) => (
          <line
            key={`h${y}`}
            x1="0"
            y1={y}
            x2="360"
            y2={y}
            stroke="var(--border-input)"
            strokeOpacity="0.12"
          />
        ))}
        <polyline
          points={line}
          fill="none"
          stroke="#EA580C"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {projected.map((point, index) => {
          const isEnd = index === projected.length - 1;
          const isStop = index > 0 && !isEnd;
          const tone = index === 0 ? 0 : isEnd ? 2 : 1;
          const labelY = point.y + (isStop ? 27 : -17);
          return (
            <g key={`${points[index]?.name}-${index}`}>
              <circle
                cx={point.x}
                cy={point.y}
                r="11"
                fill={PIN_FILL[tone] ?? PIN_FILL[1]}
                stroke="var(--surface-card)"
                strokeWidth="3"
              />
              <text
                x={point.x}
                y={point.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {index === 0 ? "A" : isEnd ? "C" : "B"}
              </text>
              <text
                x={point.x}
                y={labelY}
                textAnchor={point.x > 250 ? "end" : point.x < 110 ? "start" : "middle"}
                fontSize="12"
                fontWeight="600"
                fill="var(--ink)"
                stroke="var(--surface-card)"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {shorten(points[index]?.name ?? "")}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="absolute left-3 top-3 rounded-full bg-surface-card/95 px-3 py-1 text-[13px] font-semibold tabular-nums text-ink shadow-[0_2px_0_0_var(--surface-card-shadow)]">
        {km} km
      </span>
      <span className="absolute bottom-3 right-3 rounded-full bg-action-later px-3 py-1 text-[12px] font-semibold text-[#2D2D30]">
        {online ? "SVG" : "Offline"}
      </span>
    </div>
  );
}
