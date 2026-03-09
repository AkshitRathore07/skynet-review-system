import { useEffect, useState } from "react";
import { api } from "../api";
import type { Person, EprRecord, EprSummary } from "../types";
import { PerformanceSnapshot } from "./PerformanceSnapshot";

interface Props {
  person: Person;
  onEprClick: (epr: EprRecord) => void;
  onNewEpr: () => void;
}

export function PersonDetails({ person, onEprClick, onNewEpr }: Props) {
  const [eprs, setEprs] = useState<EprRecord[]>([]);
  const [summary, setSummary] = useState<EprSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getEprList(person.id),
      api.getEprSummary(person.id),
    ])
      .then(([eprData, summaryData]) => {
        setEprs(eprData);
        setSummary(summaryData);
      })
      .catch((err) => console.error("Failed to load person details:", err))
      .finally(() => setLoading(false));
  }, [person.id]);

  const formatPeriod = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const monthFmt = new Intl.DateTimeFormat("en", { month: "short" });
    return `${monthFmt.format(s)} – ${monthFmt.format(e)} ${e.getFullYear()}`;
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: "bg-yellow-100 text-yellow-800",
      submitted: "bg-green-100 text-green-800",
      archived: "bg-gray-200 text-gray-600",
    };
    return colors[status] || "bg-gray-100 text-gray-600";
  };

  const ratingStars = (rating: number) => {
    return "★".repeat(rating) + "☆".repeat(5 - rating);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Person header */}
      <div className="p-6 bg-gradient-to-r from-slate-800 to-slate-700 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{person.name}</h2>
            <p className="text-slate-300 text-sm mt-1">{person.email}</p>
            <div className="flex items-center gap-2 mt-3">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                person.role === "student" ? "bg-indigo-500/30 text-indigo-200" : "bg-amber-500/30 text-amber-200"
              }`}>
                {person.role.charAt(0).toUpperCase() + person.role.slice(1)}
              </span>
              {person.role === "student" && person.courseName && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                  {person.courseName}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onNewEpr}
            className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New EPR
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-400">
          <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
          Loading records...
        </div>
      ) : (
        <div className="p-6 space-y-6">
          {/* Performance Snapshot (Level 2) */}
          {summary && summary.eprCount > 0 && (
            <PerformanceSnapshot summary={summary} />
          )}

          {/* EPR Records list */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Performance Records ({eprs.length})
            </h3>
            {eprs.length === 0 ? (
              <p className="text-gray-400 text-sm">No EPR records yet.</p>
            ) : (
              <div className="space-y-2">
                {eprs.map((epr) => (
                  <button
                    key={epr.id}
                    onClick={() => onEprClick(epr)}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm text-gray-900 group-hover:text-blue-600">
                          {formatPeriod(epr.periodStart, epr.periodEnd)}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Evaluator: {epr.evaluatorName || "Unknown"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-amber-500 text-sm font-mono">
                          {ratingStars(epr.overallRating)}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(epr.status)}`}>
                          {epr.status}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
