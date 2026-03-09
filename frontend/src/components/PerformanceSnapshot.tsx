import type { EprSummary } from "../types";

interface Props {
  summary: EprSummary;
}

export function PerformanceSnapshot({ summary }: Props) {
  const ratingBar = (label: string, value: number | null) => {
    const v = value ?? 0;
    const pct = (v / 5) * 100;
    const color =
      v >= 4 ? "bg-green-500" : v >= 3 ? "bg-yellow-500" : "bg-red-500";

    return (
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500 w-28 shrink-0">{label}</span>
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-sm font-semibold text-gray-700 w-8 text-right">
          {value?.toFixed(1) ?? "–"}
        </span>
      </div>
    );
  };

  return (
    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
      <h3 className="text-sm font-semibold text-blue-800 uppercase tracking-wider mb-4 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Performance Snapshot
      </h3>

      <div className="space-y-3 mb-4">
        {ratingBar("Overall", summary.averageOverallRating)}
        {ratingBar("Technical", summary.averageTechnicalRating)}
        {ratingBar("Non-Technical", summary.averageNonTechnicalRating)}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
        <span>Based on {summary.eprCount} EPR{summary.eprCount !== 1 ? "s" : ""}</span>
      </div>

      {/* Recent trend */}
      {summary.lastThreePeriods.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-600 mb-2">Recent Trend</p>
          <div className="flex gap-2">
            {summary.lastThreePeriods.map((period, i) => (
              <div
                key={i}
                className="flex-1 bg-white rounded-md p-2 text-center border border-gray-100"
              >
                <p className="text-xs text-gray-400">{period.periodLabel}</p>
                <p className="text-lg font-bold text-gray-800">{period.overallRating}</p>
                <div className="flex justify-center gap-0.5 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-xs ${star <= period.overallRating ? "text-amber-400" : "text-gray-200"}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
