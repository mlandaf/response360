import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCases } from './CasesContext';
import { CHANNELS } from '../../types';
import type { Channel } from '../../types';
import { todayISO } from '../../utils/formatters';
import Toast from '../../components/Toast';

interface FormErrors {
  client?: string;
  channel?: string;
  description?: string;
}

export default function NewCasePage() {
  const { createCase, responsibles } = useCases();
  const navigate = useNavigate();

  const [client, setClient] = useState('');
  const [channel, setChannel] = useState<Channel | ''>('');
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState('');
  const [responsible, setResponsible] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [toast, setToast] = useState(false);

  const validate = (): boolean => {
    const errs: FormErrors = {};

    if (!client.trim()) errs.client = 'El nombre del cliente es obligatorio.';
    if (!channel) errs.channel = 'Selecciona un canal.';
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

    createCase({
      client: client.trim(),
      channel: channel as Channel,
      date,
      description: description.trim(),
      responsible: responsible || null,
    });

    setToast(true);
    setTimeout(() => navigate('/dashboard'), 1200);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {toast && (
        <Toast
          message="Reclamo registrado exitosamente"
          onClose={() => setToast(false)}
        />
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nuevo Reclamo</h1>
        <p className="text-sm text-gray-500 mt-1">
          Registra un nuevo caso de reclamo
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg border border-gray-200 p-6 space-y-5"
      >
        {/* Client */}
        <div>
          <label
            htmlFor="client"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Cliente <span className="text-red-500">*</span>
          </label>
          <input
            id="client"
            type="text"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
              errors.client ? 'border-red-400' : 'border-gray-300'
            }`}
            placeholder="Nombre del cliente o empresa"
          />
          {errors.client && (
            <p className="text-red-500 text-xs mt-1">{errors.client}</p>
          )}
        </div>

        {/* Channel */}
        <div>
          <label
            htmlFor="channel"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Canal <span className="text-red-500">*</span>
          </label>
          <select
            id="channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel)}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white ${
              errors.channel ? 'border-red-400' : 'border-gray-300'
            }`}
          >
            <option value="">Selecciona un canal</option>
            {CHANNELS.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>
          {errors.channel && (
            <p className="text-red-500 text-xs mt-1">{errors.channel}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label
            htmlFor="date"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Fecha
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Descripción <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y ${
              errors.description ? 'border-red-400' : 'border-gray-300'
            }`}
            placeholder="Describe el reclamo con detalle (mínimo 15 caracteres)"
          />
          <div className="flex justify-between mt-1">
            {errors.description ? (
              <p className="text-red-500 text-xs">{errors.description}</p>
            ) : (
              <span />
            )}
            <span
              className={`text-xs ${
                description.trim().length < 15
                  ? 'text-gray-400'
                  : 'text-green-600'
              }`}
            >
              {description.trim().length}/15 min
            </span>
          </div>
        </div>

        {/* Responsible */}
        <div>
          <label
            htmlFor="responsible"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Responsable <span className="text-gray-400">(opcional)</span>
          </label>
          <select
            id="responsible"
            value={responsible}
            onChange={(e) => setResponsible(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="">Sin asignar</option>
            {responsibles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Status info */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500">
            Estado inicial:{' '}
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
              Pendiente
            </span>
          </p>
        </div>

        {/* Actions */}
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
            Registrar Reclamo
          </button>
        </div>
      </form>
    </div>
  );
}
