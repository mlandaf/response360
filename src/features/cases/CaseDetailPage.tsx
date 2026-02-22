import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCases } from './CasesContext';
import { STATUSES } from '../../types';
import type { CaseStatus } from '../../types';
import StatusBadge from '../../components/StatusBadge';
import Toast from '../../components/Toast';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { getCaseById, changeStatus, assignResponsible, responsibles } =
    useCases();

  const [toast, setToast] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState<CaseStatus | ''>('');

  const caseData = getCaseById(id || '');

  if (!caseData) {
    return (
      <div className="text-center py-20">
        <svg
          className="mx-auto h-16 w-16 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h2 className="text-xl font-bold text-gray-900 mt-4">
          Reclamo no encontrado
        </h2>
        <p className="text-gray-500 mt-2">
          El caso "{id}" no existe en el sistema.
        </p>
        <Link
          to="/dashboard"
          className="inline-block mt-6 text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Volver al Panel
        </Link>
      </div>
    );
  }

  const handleStatusChange = () => {
    if (!targetStatus) return;
    changeStatus(caseData.id, targetStatus, statusNote);
    setToast(`Estado cambiado a "${targetStatus}"`);
    setShowStatusModal(false);
    setStatusNote('');
    setTargetStatus('');
  };

  const handleAssign = (responsible: string | null) => {
    assignResponsible(caseData.id, responsible);
    setToast(
      responsible
        ? `Responsable asignado: ${responsible}`
        : 'Responsable removido'
    );
  };

  const openStatusModal = (status: CaseStatus) => {
    setTargetStatus(status);
    setShowStatusModal(true);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Status change modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Cambiar estado a "{targetStatus}"
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nota (opcional)
              </label>
              <textarea
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y"
                placeholder="Agrega una nota sobre este cambio..."
              />
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  setShowStatusModal(false);
                  setStatusNote('');
                  setTargetStatus('');
                }}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleStatusChange}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Volver al Panel
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold text-gray-900 font-mono">
                {caseData.id}
              </h1>
              <StatusBadge status={caseData.status} />
            </div>
            <h2 className="text-lg text-gray-800">{caseData.client}</h2>
          </div>

          {caseData.status !== 'Cerrado' && (
            <div className="flex gap-2">
              {STATUSES.filter((s) => s !== caseData.status).map((s) => (
                <button
                  key={s}
                  onClick={() => openStatusModal(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer border ${
                    s === 'En proceso'
                      ? 'border-blue-300 text-blue-700 hover:bg-blue-50'
                      : s === 'Cerrado'
                      ? 'border-green-300 text-green-700 hover:bg-green-50'
                      : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  → {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Información del Reclamo
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs text-gray-500">Canal</p>
              <p className="text-sm font-medium text-gray-900">
                {caseData.channel}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Fecha</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(caseData.date)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Creado</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDateTime(caseData.createdAt)}
              </p>
            </div>
            {caseData.closedAt && (
              <div>
                <p className="text-xs text-gray-500">Cerrado</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDateTime(caseData.closedAt)}
                </p>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">Descripción</p>
            <p className="text-sm text-gray-800 leading-relaxed bg-gray-50 p-3 rounded-lg">
              {caseData.description}
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Responsable
          </h3>
          <select
            value={caseData.responsible || ''}
            onChange={(e) => handleAssign(e.target.value || null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="">Sin asignar</option>
            {responsibles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {caseData.responsible && (
            <div className="mt-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-blue-600">
                  {caseData.responsible[0]}
                </span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                {caseData.responsible}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
          Historial de Cambios
        </h3>

        {caseData.history.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">
            Sin cambios de estado registrados
          </p>
        ) : (
          <div className="space-y-4">
            {[...caseData.history].reverse().map((event, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5" />
                  {i < caseData.history.length - 1 && (
                    <div className="w-0.5 bg-gray-200 flex-1 mt-1" />
                  )}
                </div>
                <div className="pb-4 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={event.fromStatus} />
                    <span className="text-gray-400">→</span>
                    <StatusBadge status={event.toStatus} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDateTime(event.timestamp)} · {event.user}
                  </p>
                  {event.note && (
                    <p className="text-sm text-gray-600 mt-1 bg-gray-50 px-3 py-2 rounded">
                      {event.note}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
