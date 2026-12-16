export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getStatusStyles = (status) => {
  const map = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status?.toLowerCase()] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const getRoleBadgeStyles = (role) => {
  const map = {
    admin: 'bg-purple-50 text-purple-700 border-purple-200',
    doctor: 'bg-teal-50 text-teal-700 border-teal-200',
    patient: 'bg-blue-50 text-blue-700 border-blue-200',
  };
  return map[role?.toLowerCase()] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg || JSON.stringify(item)).join(', ');
  }
  return error?.message || fallback;
};
