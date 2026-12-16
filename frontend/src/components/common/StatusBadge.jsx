import { getStatusStyles } from '../../utils/formatters';

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusStyles(
        status
      )}`}
    >
      {status}
    </span>
  );
}
