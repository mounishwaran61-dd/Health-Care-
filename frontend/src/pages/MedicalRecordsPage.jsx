import { useCallback, useEffect, useState } from 'react';
import { FileText, Plus, Search } from 'lucide-react';
import { recordService } from '../services/recordService';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { MedicalRecordModal } from '../components/records/MedicalRecordModal';
import { formatDate, getErrorMessage } from '../utils/formatters';

export function MedicalRecordsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const canCreate = user?.role === 'doctor' || user?.role === 'admin';

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await recordService.list(search.trim() ? { search: search.trim() } : {});
      setRecords(data);
      if (canCreate) {
        const pats = await userService.getPatients();
        setPatients(pats);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [canCreate, search]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleCreate = async (payload) => {
    await recordService.create(payload);
    await loadRecords();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medical Records</h1>
          <p className="mt-1 text-sm text-slate-500">Clinical diagnoses, vitals, and issued prescriptions.</p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Add Medical Record
          </button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by diagnosis, patient, or doctor..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-teal-500 focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading medical records..." />
      ) : records.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No medical records yet"
          description="Clinical notes and prescriptions will appear here once added by a doctor."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {records.map((rec) => (
            <div key={rec.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{rec.diagnosis}</h3>
                  <p className="text-xs text-slate-500">
                    Patient: <span className="font-medium text-slate-700">{rec.patient_name}</span> · Doctor:{' '}
                    <span className="font-medium text-slate-700">{rec.doctor_name}</span>
                  </p>
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {formatDate(rec.record_date)}
                </span>
              </div>
              <div className="mt-3 space-y-2 text-sm">
                {rec.vitals && (
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">Vitals:</span> {rec.vitals}
                  </p>
                )}
                <p className="text-slate-600">
                  <span className="font-semibold text-slate-800">Prescription:</span> {rec.prescription}
                </p>
                {rec.treatment_plan && (
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">Treatment Plan:</span> {rec.treatment_plan}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <MedicalRecordModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        patients={patients}
        onCreated={handleCreate}
      />
    </div>
  );
}
