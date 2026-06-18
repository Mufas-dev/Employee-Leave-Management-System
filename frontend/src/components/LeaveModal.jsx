import { useState, useEffect } from 'react';
import { leaveAPI } from '../services/api';
import { toast } from 'react-toastify';

const LEAVE_TYPES = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'casual', label: 'Casual Leave' },
  { value: 'annual', label: 'Annual Leave' },
  { value: 'other', label: 'Other' },
];

const today = new Date().toISOString().split('T')[0];

function calcDays(from, to) {
  if (!from || !to) return 0;
  const diff = new Date(to) - new Date(from);
  if (diff < 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

export default function LeaveModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    type: 'sick',
    fromDate: today,
    toDate: today,
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const days = calcDays(form.fromDate, form.toDate);

  const validate = () => {
    const e = {};
    if (!form.type) e.type = 'Leave type is required';
    if (!form.fromDate) e.fromDate = 'Start date is required';
    if (!form.toDate) e.toDate = 'End date is required';
    if (form.fromDate && form.toDate && form.fromDate > form.toDate)
      e.toDate = 'End date must be after start date';
    if (days > 10) e.toDate = 'Leave cannot exceed 10 days';
    if (!form.reason.trim()) e.reason = 'Reason is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      await leaveAPI.apply(form);
      toast.success('Leave application submitted successfully!');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply leave');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md z-10 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Apply for Leave</h2>
            <p className="text-indigo-200 text-sm">Fill in the details below</p>
          </div>
          <button onClick={onClose} className="text-indigo-200 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Leave Type</label>
            <select name="type" value={form.type} onChange={handleChange} className="input-field">
              {LEAVE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">From Date</label>
              <input
                type="date"
                name="fromDate"
                value={form.fromDate}
                min={today}
                onChange={handleChange}
                className="input-field"
              />
              {errors.fromDate && <p className="text-red-500 text-xs mt-1">{errors.fromDate}</p>}
            </div>
            <div>
              <label className="label">To Date</label>
              <input
                type="date"
                name="toDate"
                value={form.toDate}
                min={form.fromDate || today}
                onChange={handleChange}
                className="input-field"
              />
              {errors.toDate && <p className="text-red-500 text-xs mt-1">{errors.toDate}</p>}
            </div>
          </div>

          {days > 0 && (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
              ${days > 10 ? 'bg-red-50 text-red-700' : 'bg-indigo-50 text-indigo-700'}`}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {days > 10
                ? `${days} days selected — exceeds 10-day limit`
                : `${days} day${days > 1 ? 's' : ''} selected`}
            </div>
          )}

          <div>
            <label className="label">Reason</label>
            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              rows={3}
              placeholder="Brief reason for leave..."
              className="input-field resize-none"
            />
            {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading || days > 10} className="btn-primary flex-1">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Submitting...
                </span>
              ) : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
