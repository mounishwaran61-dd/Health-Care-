import { useCallback, useEffect, useState } from 'react';
import { Award, Search, Stethoscope } from 'lucide-react';
import { userService } from '../services/userService';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { formatCurrency, getErrorMessage } from '../utils/formatters';

export function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userService.getDoctors(search.trim() ? { search: search.trim() } : {});
      setDoctors(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Medical Specialists</h1>
        <p className="mt-1 text-sm text-slate-500">Browse available doctors, departments, and consultation schedules.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or specialization..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-teal-500 focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading doctors..." />
      ) : doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Try adjusting your search query." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{doc.full_name}</h3>
                    <p className="text-sm font-medium text-teal-600">
                      {doc.doctor_profile?.specialization || 'General Medicine'}
                    </p>
                  </div>
                  <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                    {formatCurrency(doc.doctor_profile?.consultation_fee ?? 75)}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  {doc.doctor_profile?.bio || 'Dedicated to patient-centered evidence-based healthcare.'}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-teal-600" />
                  {doc.doctor_profile?.experience_years ?? 0} yrs exp
                </span>
                <span>{doc.doctor_profile?.available_days || 'Mon–Fri'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
