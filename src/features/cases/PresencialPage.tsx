import { useState, useMemo, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCases } from './CasesContext';
import { tipifyCase, calculatePriority, autoAssign } from '../bot/botService';
import PriorityBadge from '../../components/PriorityBadge';
import Toast from '../../components/Toast';
import type { Tipificacion, Priority } from '../../types';

interface FormErrors {
  client?: string;
  description?: string;
}

export default function PresencialPage() {
  const { createPresencial, responsibles, cases } = useCases();
  const navigate = useNavigate();

  const [client, setClient] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [toast, setToast] = useState<{ message: string; caseId: string } | null>(null);

  // Live analysis
  const analysis = useMemo<{
    tipificacion: Tipificacion | null;
    priority: Priority | null;
    assignedTo: string | null;
  }>(() => {
    if (description.trim().length < 10) {
      return { tipificacion: null, priority: null, assignedTo: null };
    }
    const tipificacion = tipifyCase(description);
    const priority = calculatePriority(tipificacion, description);
    const activeCases = cases.filter((c) => c.status !== 'Cerrado');
    const assignedTo = autoAssign(responsibles, activeCases);
    return { tipificacion, priority, assignedTo };
  }, [description, responsibles, cases]);

  const loadCount = useMemo(() => {
    if (!analysis.assignedTo) return null;
    return cases.filter(
      (c) => c.responsible === analysis.assignedTo && c.status !== 'Cerrado'
    ).length;
  }, [analysis.assignedTo, cases]);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!client.trim()) errs.client = 'El nombre del cliente es obligatorio.';
    if (!description.trim()) {
      errs.description = 'La descripción es obligatoria.';
    } else if (description.trim().length < 15) {
      errs.description = 'La descripción debe tener al menos 15 caracteres.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const newCase = createPresencial({
      client: client.trim(),
      description: description.trim(),
    });

    setToast({ message: `Reclamo ${newCase.id} registrado`, caseId: newCase.id });
  };

  const handleRegisterAnother = () => {
    setClient('');
    setDescription('');
    setErrors({});
    setToast(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Success overlay */}
      {toast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-8 w-full max-w-sm mx-4 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">¡Reclamo registrado!</h3>
            <p className="text-sm text-gray-500 mb-1">{toast.message}</p>
            {analysis.assignedTo && (
              <p className="text-sm text-gray-600 font-medium mb-6">
                Asignado a: {analysis.assignedTo}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleRegisterAnother}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
              >
                Registrar otro reclamo
              </button>
              <button
                onClick={() => navigate(`/case/${toast.caseId}`)}
                className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition cursor-pointer"
              >
                Ver detalle del caso
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-sm text-gray-400 hover:text-gray-600 mt-1 cursor-pointer"
              >
                Ir al panel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Atención Presencial</h1>
        <p className="text-sm text-gray-500 mt-1">
          Registro rápido de reclamos con auto-asignación y tipificación IA
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 bg-white rounded-lg border border-gray-200 p-6 space-y-4"
        >
          {/* Client */}
          <div>
            <label htmlFor="client" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del cliente <span className="text-red-500">*</span>
            </label>
            <input
              id="client"
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.client ? 'border-red-400' : 'border-gray-300'
              }`}
              placeholder="Nombre o empresa del cliente"
            />
            {errors.client && (
              <p className="text-red-500 text-xs mt-1">{errors.client}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Descripción del reclamo <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y ${
                errors.description ? 'border-red-400' : 'border-gray-300'
              }`}
              placeholder="Describe el motivo del reclamo (el sistema lo analizará automáticamente)..."
            />
            <div className="flex justify-between mt-1">
              {errors.description ? (
                <p className="text-red-500 text-xs">{errors.description}</p>
              ) : (
                <span />
              )}
              <span
                className={`text-xs ${
                  description.trim().length < 15 ? 'text-gray-400' : 'text-green-600'
                }`}
              >
                {description.trim().length}/15 min
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
            >
              Registrar y Asignar →
            </button>
          </div>
        </form>

        {/* Live analysis panel */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-5 sticky top-24">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Análisis automático (IA)
            </h3>

            {description.trim().length < 10 ? (
              <p className="text-sm text-gray-400 text-center py-4">
                Escribe la descripción para ver el análisis en tiempo real
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tipificación</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-800 bg-gray-100 px-3 py-1 rounded-full">
                    🏷 {analysis.tipificacion}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Prioridad</p>
                  <PriorityBadge priority={analysis.priority} />
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Se asignará a</p>
                  {analysis.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-blue-600">
                          {analysis.assignedTo[0]}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{analysis.assignedTo}</p>
                        <p className="text-xs text-gray-400">
                          {loadCount} caso{loadCount !== 1 ? 's' : ''} activo{loadCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">Sin responsables configurados</p>
                  )}
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs text-gray-400">
                    Canal: <span className="font-medium text-gray-600">Presencial</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Estado inicial:{' '}
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                      Pendiente
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
