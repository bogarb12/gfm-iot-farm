"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface DataPoint {
  x: number;
  y: number;
  node?: string;
}

interface ScatterPlotProps {
  data: DataPoint[];
  xKey?: string;
  yKey?: string;
  xLabel: string;
  yLabel: string;
  regression?: { slope: number; intercept: number } | null;
  nodeColors?: Record<string, string>;
}

const DEFAULT_COLORS: Record<string, string> = {
  "Node A": "#3b82f6",
  "Node B": "#f59e0b",
  "Node C": "#10b981",
};

export default function ScatterPlot({
  data,
  xLabel,
  yLabel,
  regression,
  nodeColors = DEFAULT_COLORS,
}: ScatterPlotProps) {
  const nodes = [...new Set(data.map((d) => d.node || "all"))];

  const xMin = Math.min(...data.map((d) => d.x));
  const xMax = Math.max(...data.map((d) => d.x));

  // Build regression line points
  const regressionPoints =
    regression
      ? [
          { x: xMin, y: regression.slope * xMin + regression.intercept },
          { x: xMax, y: regression.slope * xMax + regression.intercept },
        ]
      : null;

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ScatterChart margin={{ top: 10, right: 20, bottom: 40, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
        <XAxis
          type="number"
          dataKey="x"
          name={xLabel}
          tick={{ fontSize: 12 }}
          label={{ value: xLabel, position: "bottom", offset: 20, fontSize: 13 }}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={yLabel}
          tick={{ fontSize: 12 }}
          label={{ value: yLabel, angle: -90, position: "insideLeft", offset: -5, fontSize: 13 }}
        />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={({ payload }) => {
            if (!payload || payload.length === 0) return null;
            const p = payload[0].payload as DataPoint;
            return (
              <div className="rounded-lg border border-zinc-200 bg-white p-2 text-xs shadow dark:border-zinc-700 dark:bg-zinc-900">
                <p className="font-semibold text-zinc-700 dark:text-zinc-200">{p.node || "Data"}</p>
                <p className="text-zinc-500 dark:text-zinc-400">
                  {xLabel}: {p.x}
                </p>
                <p className="text-zinc-500 dark:text-zinc-400">
                  {yLabel}: {p.y}
                </p>
              </div>
            );
          }}
        />
        {nodes.map((node) => (
          <Scatter
            key={node}
            name={node}
            data={data.filter((d) => (d.node || "all") === node)}
            fill={nodeColors[node] || "#6366f1"}
            opacity={0.7}
          />
        ))}
        {regressionPoints && (
          <ReferenceLine
            segment={[
              { x: regressionPoints[0].x, y: regressionPoints[0].y },
              { x: regressionPoints[1].x, y: regressionPoints[1].y },
            ]}
            stroke="#ef4444"
            strokeWidth={2}
            strokeDasharray="6 3"
          />
        )}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
