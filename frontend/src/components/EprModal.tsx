import { useState, useEffect } from "react";
import { api } from "../api";
import type { Person, EprRecord } from "../types";

interface Props {
  epr: EprRecord | null;
  person: Person;
  isCreating: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function EprModal({ epr, person, isCreating, onClose, onSaved }: Props) {
  const [editing, setEditing] = useState(isCreating);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Detail data (only needed when viewing an existing EPR by ID)
  const [detail, setDetail] = useState<EprRecord | null>(epr);

  // Form state
  const [periodStart, setPeriodStart] = useState(epr?.periodStart ?? "");
  const [periodEnd, setPeriodEnd] = useState(epr?.periodEnd ?? "");
  const [overallRating, setOverallRating] = useState(epr?.overallRating ?? 3);
  const [technicalSkillsRating, setTechnicalSkillsRating] = useState(epr?.technicalSkillsRating ?? 3);
  const [nonTechnicalSkillsRating, setNonTechnicalSkillsRating] = useState(epr?.nonTechnicalSkillsRating ?? 3);
  const [remarks, setRemarks] = useState(epr?.remarks ?? "");
  const [status, setStatus] = useState<"draft" | "submitted" | "archived">(epr?.status ?? "draft");

  // Load full detail if we have an ID
  useEffect(() => {
    if (epr?.id && !isCreating) {
      api.getEprDetail(epr.id).then(setDetail).catch(console.error);
    }
  }, [epr?.id, isCreating]);

  // Update form when detail loads
  useEffect(() => {
    if (detail) {
      setPeriodStart(detail.periodStart);
      setPeriodEnd(detail.periodEnd);
      setOverallRating(detail.overallRating);
      setTechnicalSkillsRating(detail.technicalSkillsRating);
      setNonTechnicalSkillsRating(detail.nonTechnicalSkillsRating);
      setRemarks(detail.remarks ?? "");
      setStatus(detail.status);
    }
  }, [detail]);

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      if (isCreating) {
        await api.createEpr({
          personId: person.id,
          evaluatorId: person.id, // simplified: self-assign for now
          roleType: person.role === "student" ? "student" : "instructor",
          periodStart,
          periodEnd,
          overallRating,
          technicalSkillsRating,
          nonTechnicalSkillsRating,
          remarks,
          status,
        });
      } else if (epr) {
        await api.updateEpr(epr.id, {
          overallRating,
          technicalSkillsRating,
          nonTechnicalSkillsRating,
          remarks,
          status,
        });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const currentData = detail || epr;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const ratingStars = (rating: number) =>
    "★".repeat(rating) + "☆".repeat(5 - rating);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {isCreating ? "New EPR" : editing ? "Edit EPR" : "EPR Detail"}
            </h2>
            <p className="text-sm text-gray-500">{person.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-5">
          {error && (
            <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {editing || isCreating ? (
            /* ---- EDIT / CREATE FORM ---- */
            <>
              {isCreating && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Period Start</label>
                    <input
                      type="date"
                      value={periodStart}
                      onChange={(e) => setPeriodStart(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Period End</label>
                    <input
                      type="date"
                      value={periodEnd}
                      onChange={(e) => setPeriodEnd(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              <RatingInput label="Overall Rating" value={overallRating} onChange={setOverallRating} />
              <RatingInput label="Technical Skills" value={technicalSkillsRating} onChange={setTechnicalSkillsRating} />
              <RatingInput label="Non-Technical Skills (CRM)" value={nonTechnicalSkillsRating} onChange={setNonTechnicalSkillsRating} />

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Remarks</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Write evaluation remarks..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "submitted" | "archived")}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="submitted">Submitted</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                {!isCreating && (
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {saving ? "Saving..." : isCreating ? "Create EPR" : "Save Changes"}
                </button>
              </div>
            </>
          ) : (
            /* ---- VIEW MODE ---- */
            currentData && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Period</p>
                    <p className="text-sm font-medium text-gray-800">
                      {formatDate(currentData.periodStart)} – {formatDate(currentData.periodEnd)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Status</p>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                      currentData.status === "draft"
                        ? "bg-yellow-100 text-yellow-800"
                        : currentData.status === "submitted"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-200 text-gray-600"
                    }`}>
                      {currentData.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Overall Rating</span>
                    <span className="text-amber-500 font-mono">{ratingStars(currentData.overallRating)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Technical Skills</span>
                    <span className="text-amber-500 font-mono">{ratingStars(currentData.technicalSkillsRating)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Non-Technical Skills</span>
                    <span className="text-amber-500 font-mono">{ratingStars(currentData.nonTechnicalSkillsRating)}</span>
                  </div>
                </div>

                {currentData.remarks && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Remarks</p>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{currentData.remarks}</p>
                  </div>
                )}

                {currentData.evaluatorName && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Evaluator</p>
                    <p className="text-sm text-gray-700">{currentData.evaluatorName}</p>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setEditing(true)}
                    className="px-4 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                </div>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function RatingInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-2">{label}</label>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={`text-2xl transition-colors ${
              star <= value ? "text-amber-400 hover:text-amber-500" : "text-gray-200 hover:text-gray-300"
            }`}
          >
            ★
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-500">{value}/5</span>
      </div>
    </div>
  );
}
