import type { Case, CaseStatus, Channel } from '../../../types';
import { STATUSES } from '../../../types';

interface SummaryCardsProps {
  cases: Case[];
}

export default function SummaryCards({ cases }: SummaryCardsProps) {
  const counts: Record<CaseStatus, number> = {
    Pendiente: 0,
    'En proceso': 0,
    Cerrado: 0,
  };

  const channelCounts: Record<string, number> = {};
  let highPriority = 0;

  for (const c of cases) {
    counts[c.status]++;
    channelCounts[c.channel] = (channelCounts[c.channel] || 0) + 1;
    if (c.priority === 'Alta' && c.status !== 'Cerrado') highPriority++;
  }

  let topChannel: Channel | string = '—';
  let topCount = 0;
  for (const [ch, n] of Object.entries(channelCounts)) {
    if (n > topCount) {
      topCount = n;
      topChannel = ch;
    }
  }

  const cards = [
    ...STATUSES.map((s) => ({
      label: s,
      value: counts[s],
      color:
        s === 'Pendiente'
          ? 'border-amber-400 bg-amber-50'
          : s === 'En proceso'
          ? 'border-blue-400 bg-blue-50'
          : 'border-green-400 bg-green-50',
      textColor:
        s === 'Pendiente'
          ? 'text-amber-700'
          : s === 'En proceso'
          ? 'text-blue-700'
          : 'text-green-700',
    })),
    {
      label: 'Total',
      value: cases.length,
      color: 'border-gray-300 bg-white',
      textColor: 'text-gray-700',
    },
    {
      label: 'Alta prioridad',
      value: highPriority,
      color: 'border-red-400 bg-red-50',
      textColor: 'text-red-700',
    },
    {
      label: 'Canal más frecuente',
      value: topChannel,
      color: 'border-purple-400 bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`border-l-4 rounded-lg p-4 ${card.color}`}
        >
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            {card.label}
          </p>
          <p className={`text-2xl font-bold mt-1 ${card.textColor}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
