import { Link } from 'react-router-dom';
import { Activity, CalendarCheck, FileHeart, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: CalendarCheck,
      title: 'Smart Appointment Scheduling',
      description: 'Book consultations with specialists, track status in real time, and avoid double-bookings.',
    },
    {
      icon: FileHeart,
      title: 'Digital Medical Records',
      description: 'Securely store diagnoses, vitals, prescriptions, and treatment plans in one place.',
    },
    {
      icon: ShieldCheck,
      title: 'Role-Based Access Control',
      description: 'Dedicated workflows and permissions tailored for Admins, Doctors, and Patients.',
    },
    {
      icon: Users,
      title: 'Patient & Doctor Directory',
      description: 'Search specialists by department, view consultation fees, and manage patient profiles.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">MediCare</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
                <Stethoscope className="h-3.5 w-3.5" />
                Modern Healthcare Management
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Connected care for <span className="text-teal-600">patients, doctors, and clinics.</span>
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">
                MediCare streamlines appointment booking, clinical documentation, and healthcare analytics in one clean,
                role-based portal built with React and FastAPI.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                >
                  Create Patient or Doctor Account
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In to Portal
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-teal-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Patients</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">Self-Service</p>
                  <p className="mt-1 text-xs text-slate-600">Book slots & review prescriptions anytime.</p>
                </div>
                <div className="rounded-2xl bg-sky-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">Doctors</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">Clinical Flow</p>
                  <p className="mt-1 text-xs text-slate-600">Confirm visits & record patient vitals.</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Admins</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">Full Analytics</p>
                  <p className="mt-1 text-xs text-slate-600">Monitor clinic volume & user directory.</p>
                </div>
                <div className="rounded-2xl bg-purple-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">Security</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">JWT + RBAC</p>
                  <p className="mt-1 text-xs text-slate-600">Encrypted passwords & scoped endpoints.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Everything Needed to Run a Clinic</h2>
              <p className="mt-2 text-slate-600">Clean, modular features designed for clarity and reliability.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="rounded-2xl border border-slate-200 p-6 transition hover:shadow-md">
                    <div className="mb-4 inline-flex rounded-xl bg-teal-50 p-3 text-teal-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
