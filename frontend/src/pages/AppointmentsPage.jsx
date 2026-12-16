import { useCallback, useEffect, useState } from 'react';
import { Calendar, Plus, Search } from 'lucide-react';
import { appointmentService } from '../services/appointmentService';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { AppointmentBookingModal } from '../components/appointments/AppointmentBookingModal';
import { formatDate, getErrorMessage } from '../utils/formatters';

export function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptsData, docsData] = await Promise.all([
        appointmentService.list({
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
        userService.getDoctors(),
      ]);
      setAppointments(apptsData);
      setDoctors(docsData);

      if (user?.role === 'admin') {
        const patsData = await userService.getPatients();
        setPatients(patsData);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, user?.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (payload) => {
    await appointmentService.create(payload);
    await loadData();
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await appointmentService.updateStatus(id, newStatus);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const canBook = user?.role === 'patient' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">Schedule, filter, and manage consultation statuses.</p>
        </div>
        {canBook && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            Book Appointment
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor, patient, or reason..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description="Try clearing your filters or book a new consultation."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Date & Time</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Reason</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4 font-medium text-slate-900">
                      <div>{formatDate(appt.appointment_date)}</div>
                      <div className="text-xs text-slate-500">{appt.appointment_time}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{appt.patient_name}</td>
                    <td className="px-5 py-4 text-slate-700">{appt.doctor_name}</td>
                    <td className="px-5 py-4 text-slate-600">
                      <div>{appt.reason}</div>
                      {appt.notes && <div className="text-xs text-slate-400">{appt.notes}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={appt.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        {(user?.role === 'doctor' || user?.role === 'admin') && appt.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(appt.id, 'confirmed')}
                            className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                          >
                            Confirm
                          </button>
                        )}
                        {(user?.role === 'doctor' || user?.role === 'admin') &&
                          (appt.status === 'pending' || appt.status === 'confirmed') && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(appt.id, 'completed')}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              Complete
                            </button>
                          )}
                        {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(appt.id, 'cancelled')}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AppointmentBookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        doctors={doctors}
        patients={patients}
        currentUser={user}
        onCreated={handleCreate}
      />
    </div>
  );
}
