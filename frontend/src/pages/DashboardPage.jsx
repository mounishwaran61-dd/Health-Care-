import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, FileText, Stethoscope, Users } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { useAuth } from '../hooks/useAuth';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { AppointmentTrendsChart, StatusBreakdownChart } from '../components/charts/DashboardCharts';
import { formatDate, getErrorMessage } from '../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await analyticsService.getDashboardStats();
        setStats(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard analytics..." />;

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {user?.role === 'admin'
            ? 'Clinic Overview'
            : user?.role === 'doctor'
            ? 'Doctor Workspace'
            : 'Patient Health Portal'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time summary of appointments, care activity, and medical records.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Appointments"
          value={stats?.total_appointments ?? 0}
          subtitle="All scheduled consultations"
          icon={Calendar}
          accent="teal"
        />
        <StatCard
          title="Pending Visits"
          value={stats?.pending_appointments ?? 0}
          subtitle="Awaiting confirmation"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Completed Visits"
          value={stats?.completed_appointments ?? 0}
          subtitle="Finished consultations"
          icon={CheckCircle2}
          accent="emerald"
        />
        {user?.role === 'admin' ? (
          <StatCard
            title="Registered Doctors"
            value={stats?.total_doctors ?? 0}
            subtitle={`${stats?.total_patients ?? 0} patients enrolled`}
            icon={Stethoscope}
            accent="sky"
          />
        ) : (
          <StatCard
            title="Medical Records"
            value={stats?.total_records ?? 0}
            subtitle={user?.role === 'doctor' ? 'Issued clinical notes' : 'Available health records'}
            icon={FileText}
            accent="purple"
          />
        )}
      </div>

      {user?.role === 'admin' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Total Patients"
            value={stats?.total_patients ?? 0}
            subtitle="Active registered patients"
            icon={Users}
            accent="sky"
          />
          <StatCard
            title="Total Medical Records"
            value={stats?.total_records ?? 0}
            subtitle="Clinical records stored"
            icon={FileText}
            accent="purple"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <AppointmentTrendsChart data={stats?.appointments_by_date || []} />
        <StatusBreakdownChart data={stats?.status_breakdown || []} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-4 text-base font-semibold text-slate-900">Recent Appointments</h3>
        {!stats?.recent_appointments?.length ? (
          <p className="py-6 text-center text-sm text-slate-500">No recent appointments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Date & Time</th>
                  <th className="pb-3 pr-4">Patient</th>
                  <th className="pb-3 pr-4">Doctor</th>
                  <th className="pb-3 pr-4">Reason</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recent_appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {formatDate(appt.appointment_date)} · {appt.appointment_time}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{appt.patient_name}</td>
                    <td className="py-3 pr-4 text-slate-600">{appt.doctor_name}</td>
                    <td className="py-3 pr-4 text-slate-600">{appt.reason}</td>
                    <td className="py-3">
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
