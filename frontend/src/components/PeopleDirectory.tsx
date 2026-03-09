import { useEffect, useState, useCallback } from "react";
import { api } from "../api";
import type { Person } from "../types";

interface Props {
  selectedPerson: Person | null;
  onSelectPerson: (person: Person) => void;
}

export function PeopleDirectory({ selectedPerson, onSelectPerson }: Props) {
  const [activeTab, setActiveTab] = useState<"student" | "instructor">("student");
  const [search, setSearch] = useState("");
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPeople = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getPeople({ role: activeTab, search: search || undefined });
      setPeople(data);
    } catch (err) {
      console.error("Failed to fetch people:", err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    const timer = setTimeout(fetchPeople, 300);
    return () => clearTimeout(timer);
  }, [fetchPeople]);

  const statusColor = (status: string | null | undefined) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "dropped": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Tab buttons */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("student")}
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${
            activeTab === "student"
              ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Students
        </button>
        <button
          onClick={() => setActiveTab("instructor")}
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${
            activeTab === "instructor"
              ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Instructors
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-gray-100">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* People list */}
      <div className="max-h-[calc(100vh-320px)] overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-400">
            <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
            Loading...
          </div>
        ) : people.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No results</div>
        ) : (
          people.map((person) => (
            <button
              key={person.id}
              onClick={() => onSelectPerson(person)}
              className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors hover:bg-gray-50 ${
                selectedPerson?.id === person.id ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-gray-900">{person.name}</p>
                  <p className="text-xs text-gray-500">{person.email}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                    person.role === "student" ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {person.role}
                  </span>
                  {person.role === "student" && person.courseName && (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-gray-500">{person.courseName}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${statusColor(person.enrollmentStatus)}`}>
                        {person.enrollmentStatus}
                      </span>
                    </div>
                  )}
                  {person.role === "instructor" && (
                    <span className="text-xs text-gray-500">
                      {person.totalEprsWritten} EPR{person.totalEprsWritten !== 1 ? "s" : ""} written
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
