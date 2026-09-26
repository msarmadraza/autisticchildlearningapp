import React, { useId, useMemo } from "react";
import { ClipPath, Defs, G, Path } from "react-native-svg";
import type { TraceStep } from "../data/tracing-engine";
import { revealedFill, type StrokeFill } from "../data/tracing-fill";

export function TracingInk({
  step,
  geometry,
  travel,
  color,
}: {
  step: TraceStep;
  geometry: StrokeFill;
  travel: number;
  color: string;
}) {
  const clipId = `tracing-fill-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const complete = step.kind === "dot" || travel >= step.length;
  const reveal = useMemo(
    () =>
      complete ? geometry.path : revealedFill(geometry, travel, step.length),
    [complete, geometry, travel, step.length],
  );
  if (!reveal) return null;
  if (complete)
    return <Path d={geometry.path} fill={color} fillRule="evenodd" />;
  return (
    <G>
      <Defs>
        <ClipPath id={clipId}>
          <Path d={geometry.path} fillRule="evenodd" clipRule="evenodd" />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        {/* Overlap subpixel slice edges; the exact silhouette contains all ink. */}
        <Path
          d={reveal}
          fill={color}
          fillRule="nonzero"
          stroke={color}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </G>
    </G>
  );
}
