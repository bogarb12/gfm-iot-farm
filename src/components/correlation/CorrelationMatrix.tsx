"use client";

interface CorrelationMatrixProps {
  matrix: Record<string, Record<string, number>>;
  labels?: Record<string, string>;
}

function getColor(r: number): string {
  const abs = Math.abs(r);
  if (r > 0) {
    if (abs > 0.7) return "bg-green-600 text-white";
    if (abs > 0.4) return "bg-green-400 text-white";
    if (abs > 0.2) return "bg-green-200 text-green-900";
    return "bg-green-50 text-green-800";
  }
  if (r < 0) {
    if (abs > 0.7) return "bg-red-600 text-white";
    if (abs > 0.4) return "bg-red-400 text-white";
    if (abs > 0.2) return "bg-red-200 text-red-900";
    return "bg-red-50 text-red-800";
  }
  return "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400";
}

export default function CorrelationMatrix({ matrix, labels }: CorrelationMatrixProps) {
  const keys = Object.keys(matrix);

  const getLabel = (key: string) => labels?.[key] || key;

  return (
    <div className="overflow-x-auto">
      <table className="text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="p-2" />
            {keys.map((k) => (
              <th
                key={k}
                className="p-2 text-center font-medium text-zinc-600 dark:text-zinc-300 min-w-[70px]"
              >
                {getLabel(k)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {keys.map((row) => (
            <tr key={row}>
              <td className="p-2 font-medium text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                {getLabel(row)}
              </td>
              {keys.map((col) => {
                const val = matrix[row][col];
                return (
                  <td key={col} className="p-1">
                    <div
                      className={`flex items-center justify-center rounded-lg h-10 w-16 sm:w-20 font-mono font-semibold text-xs ${getColor(val)}`}
                    >
                      {val.toFixed(2)}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
