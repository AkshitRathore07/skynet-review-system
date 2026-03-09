import { useState } from "react";
import { PeopleDirectory } from "./components/PeopleDirectory";
import { PersonDetails } from "./components/PersonDetails";
import { EprModal } from "./components/EprModal";
import type { Person, EprRecord } from "./types";

export default function App() {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [selectedEpr, setSelectedEpr] = useState<EprRecord | null>(null);
  const [showEprModal, setShowEprModal] = useState(false);
  const [isCreatingEpr, setIsCreatingEpr] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEprClick = (epr: EprRecord) => {
    setSelectedEpr(epr);
    setIsCreatingEpr(false);
    setShowEprModal(true);
  };

  const handleNewEpr = () => {
    setSelectedEpr(null);
    setIsCreatingEpr(true);
    setShowEprModal(true);
  };

  const handleEprSaved = () => {
    setShowEprModal(false);
    setSelectedEpr(null);
    setIsCreatingEpr(false);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="bg-blue-500 rounded-lg p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Skynet EPR</h1>
            <p className="text-xs text-slate-400">AIRMAN Academy – Electronic Progress & Performance Record</p>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left pane – People directory */}
          <div className="lg:col-span-2">
            <PeopleDirectory
              selectedPerson={selectedPerson}
              onSelectPerson={setSelectedPerson}
            />
          </div>

          {/* Right pane – Person details */}
          <div className="lg:col-span-3">
            {selectedPerson ? (
              <PersonDetails
                key={`${selectedPerson.id}-${refreshKey}`}
                person={selectedPerson}
                onEprClick={handleEprClick}
                onNewEpr={handleNewEpr}
              />
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-400">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <p className="text-lg font-medium">Select a person</p>
                <p className="text-sm mt-1">Choose someone from the directory to view their profile and EPR records</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* EPR Modal */}
      {showEprModal && selectedPerson && (
        <EprModal
          epr={selectedEpr}
          person={selectedPerson}
          isCreating={isCreatingEpr}
          onClose={() => { setShowEprModal(false); setSelectedEpr(null); }}
          onSaved={handleEprSaved}
        />
      )}
    </div>
  );
}
