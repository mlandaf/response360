import type { CaseStatus, Priority } from '../../../types';
import { STATUSES, PRIORITIES } from '../../../types';

interface CaseFiltersProps {
  statusFilter: CaseStatus | '';
  responsibleFilter: string;
  dateRange: string;
  search: string;
  priorityFilter: Priority | '';
  responsibles: string[];
  onStatusChange: (v: CaseStatus | '') => void;
  onResponsibleChange: (v: string) => void;
  onDateRangeChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  onPriorityChange: (v: Priority | '') => void;
}

export default function CaseFilters({
  statusFilter,
  responsibleFilter,
  dateRange,
  search,
  priorityFilter,
  responsibles,
  onStatusChange,
  onResponsibleChange,
  onDateRangeChange,
  onSearchChange,
  onPriorityChange,
}: CaseFiltersProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Search */}
        <div className="lg:col-span-2">
          <input
            type="text"
            placeholder="Buscar por ID, cliente o descripción..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as CaseStatus | '')}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
        >
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value as Priority | '')}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
        >
          <option value="">Todas las prioridades</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {/* Responsible */}
        <select
          value={responsibleFilter}
          onChange={(e) => onResponsibleChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
        >
          <option value="">Todos los responsables</option>
          <option value="__none__">Sin asignar</option>
          {responsibles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {/* Date range */}
        <select
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
        >
          <option value="all">Todo</option>
          <option value="today">Hoy</option>
          <option value="7">Últimos 7 días</option>
          <option value="30">Últimos 30 días</option>
        </select>
      </div>
    </div>
  );
}
