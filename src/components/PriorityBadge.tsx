import type { Priority } from '../types';

interface PriorityBadgeProps {
  priority: Priority | null;
}

export default function PriorityBadge({ priority }: PriorityBadgeProps) {
  if (!priority) return null;

  const styles: Record<Priority, string> = {
    Alta: 'bg-red-100 text-red-800',
    Media: 'bg-amber-100 text-amber-800',
    Baja: 'bg-gray-100 text-gray-700',
  };

  const icons: Record<Priority, string> = {
    Alta: '⚡',
    Media: '●',
    Baja: '○',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${styles[priority]}`}
    >
      <span>{icons[priority]}</span>
      {priority}
    </span>
  );
}
