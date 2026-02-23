import { useNavigate } from 'react-router-dom';
import type { Case, CaseStatus } from '../../../types';
import { STATUSES } from '../../../types';
import StatusBadge from '../../../components/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge';
import { formatDate } from '../../../utils/formatters';
import EmptyState from '../../../components/EmptyState';

const SOURCE_ICONS: Record<string, string> = {
  rrss: '🤖',
  presencial: '👤',
  manual: '',
};

interface CaseTableProps {
  cases: Case[];
  responsibles: string[];
  onChangeStatus: (id: string, status: CaseStatus) => void;
  onAssignResponsible: (id: string, responsible: string | null) => void;
}

export default function CaseTable({
  cases,
  responsibles,
  onChangeStatus,
  onAssignResponsible,
}: CaseTableProps) {
  const navigate = useNavigate();

  if (cases.length === 0) {
    return (
      <EmptyState
        title="No se encontraron reclamos"
        description="Intenta ajustar los filtros o crea un nuevo reclamo."
      />
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-600">ID</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Cliente</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden md:table-cell">Canal</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Estado</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden lg:table-cell">Prioridad</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden xl:table-cell">Tipo</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden lg:table-cell">Responsable</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 hidden sm:table-cell">Fecha</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cases.map((c) => (
              <tr
                key={c.id}
                className="hover:bg-gray-50 transition"
              >
                <td className="py-3 px-4 font-mono text-xs text-blue-600 whitespace-nowrap">
                  {SOURCE_ICONS[c.source] && (
                    <span className="mr-1" title={c.source === 'rrss' ? 'RRSS Bot' : 'Presencial'}>
                      {SOURCE_ICONS[c.source]}
                    </span>
                  )}
                  {c.id}
                </td>
                <td className="py-3 px-4 font-medium text-gray-900 max-w-[180px] truncate">
                  {c.client}
                </td>
                <td className="py-3 px-4 text-gray-600 hidden md:table-cell">{c.channel}</td>
                <td className="py-3 px-4">
                  <StatusBadge status={c.status} />
                </td>
                <td className="py-3 px-4 hidden lg:table-cell">
                  <PriorityBadge priority={c.priority} />
                </td>
                <td className="py-3 px-4 hidden xl:table-cell">
                  {c.tipificacion ? (
                    <span className="text-xs text-gray-500 truncate block max-w-[140px]" title={c.tipificacion}>
                      {c.tipificacion}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300">—</span>
                  )}
                </td>
                <td className="py-3 px-4 hidden lg:table-cell">
                  <select
                    value={c.responsible || ''}
                    onChange={(e) =>
                      onAssignResponsible(c.id, e.target.value || null)
                    }
                    className="text-sm border border-gray-200 rounded px-2 py-1 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Sin asignar</option>
                    {responsibles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 text-gray-500 hidden sm:table-cell whitespace-nowrap">
                  {formatDate(c.date)}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => navigate(`/case/${c.id}`)}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 rounded hover:bg-blue-50 transition cursor-pointer"
                    >
                      Ver
                    </button>
                    {c.source === 'rrss' && (
                      <button
                        onClick={() => navigate(`/chat/${c.id}`)}
                        className="text-purple-600 hover:text-purple-800 text-xs font-medium px-2 py-1 rounded hover:bg-purple-50 transition cursor-pointer"
                      >
                        Chat
                      </button>
                    )}
                    {c.status !== 'Cerrado' && (
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            onChangeStatus(c.id, e.target.value as CaseStatus);
                            e.target.value = '';
                          }
                        }}
                        className="text-xs border border-gray-200 rounded px-1 py-1 bg-white cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="">Estado</option>
                        {STATUSES.filter((s) => s !== c.status).map((s) => (
                          <option key={s} value={s}>
                            → {s}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
