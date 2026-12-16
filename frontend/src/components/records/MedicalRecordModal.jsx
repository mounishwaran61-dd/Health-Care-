import { useState } from 'react';
import { Modal } from '../common/Modal';
import { getErrorMessage } from '../../utils/formatters';

export function MedicalRecordModal({ isOpen, onClose, patients, onCreated }) {
  const [form, setForm] = useState({
    patient_id: '',
    diagnosis: '',
    prescription: '',
    treatment_plan: '',
    vitals: '',
    record_date: new Date().toISOString().split('T')[0],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.patient_id || !form.diagnosis.trim() || !form.prescription.trim()) {
      setError('Patient, diagnosis, and prescription are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreated({
        patient_id: Number(form.patient_id),
        diagnosis: form.diagnosis.trim(),
        prescription: form.prescription.trim(),
        treatment_plan: form.treatment_plan.trim() || null,
        vitals: form.vitals.trim() || null,
        record_date: form.record_date,
      });
      setForm({
        patient_id: '',
        diagnosis: '',
        prescription: '',
        treatment_plan: '',
        vitals: '',
        record_date: new Date().toISOString().split('T')[0],
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Medical Record">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Patient</label>
            <select
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              required
            >
              <option value="">Select patient...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Record Date</label>
            <input
              type="date"
              value={form.record_date}
              onChange={(e) => setForm({ ...form, record_date: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Diagnosis</label>
          <input
            type="text"
            placeholder="e.g., Seasonal Allergic Rhinitis"
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Vitals</label>
          <input
            type="text"
            placeholder="e.g., BP: 120/80 mmHg, Temp: 98.4°F, HR: 72 bpm"
            value={form.vitals}
            onChange={(e) => setForm({ ...form, vitals: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Prescription</label>
          <textarea
            rows={2}
            placeholder="Medications, dosage, and duration..."
            value={form.prescription}
            onChange={(e) => setForm({ ...form, prescription: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Treatment Plan</label>
          <textarea
            rows={2}
            placeholder="Rest, hydration, follow-up instructions..."
            value={form.treatment_plan}
            onChange={(e) => setForm({ ...form, treatment_plan: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save Record'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
