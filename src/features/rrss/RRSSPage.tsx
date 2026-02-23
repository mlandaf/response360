import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCases } from '../cases/CasesContext';
import { RRSS_CHANNELS } from '../../types';
import type { Channel } from '../../types';
import { RRSS_SAMPLE_MESSAGES, generateAgentSummary } from '../bot/botService';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Toast from '../../components/Toast';

const CHANNEL_ICONS: Record<string, string> = {
  Instagram: '📸',
  Facebook: '📘',
  WhatsApp: '💬',
};

const CHANNEL_COLORS: Record<string, string> = {
  Instagram: 'bg-pink-50 border-pink-200',
  Facebook: 'bg-blue-50 border-blue-200',
  WhatsApp: 'bg-green-50 border-green-200',
};

export default function RRSSPage() {
  const { cases, responsibles, createFromRRSS, escalateCase } = useCases();
  const navigate = useNavigate();

  const [showSimulator, setShowSimulator] = useState(false);
  const [simChannel, setSimChannel] = useState<Channel>('Instagram');
  const [simClient, setSimClient] = useState('');
  const [simMessage, setSimMessage] = useState('');
  const [channelFilter, setChannelFilter] = useState<Channel | ''>('');
  const [toast, setToast] = useState<string | null>(null);

  const [escalateModal, setEscalateModal] = useState<{
    caseId: string;
    summary: string;
  } | null>(null);
  const [escalateResponsible, setEscalateResponsible] = useState('');

  const rrssCases = useMemo(() => {
    return cases.filter((c) => {
      if (c.source !== 'rrss') return false;
      if (channelFilter && c.channel !== channelFilter) return false;
      return true;
    });
  }, [cases, channelFilter]);

  const handleUseExample = () => {
    const examples = RRSS_SAMPLE_MESSAGES.filter(
      (m) => m.channel === simChannel
    );
    if (examples.length === 0) return;
    const ex = examples[Math.floor(Math.random() * examples.length)];
    setSimClient(ex.client);
    setSimMessage(ex.message);
  };

  const handleSend = () => {
    if (!simMessage.trim() || !simClient.trim()) return;
    const newCase = createFromRRSS({
      client: simClient.trim(),
      channel: simChannel,
      description: simMessage.trim(),
    });
    setToast(`Caso ${newCase.id} registrado y respondido por el bot`);
    setSimMessage('');
    setSimClient('');
    setShowSimulator(false);
  };

  const handleDerive = (caseId: string) => {
    const c = cases.find((x) => x.id === caseId);
    if (!c) return;
    // Generate preview summary without saving yet
    const summary = generateAgentSummary(c);
    setEscalateModal({ caseId, summary });
    setEscalateResponsible(responsibles[0] ?? '');
  };

  const handleConfirmDerive = () => {
    if (!escalateModal || !escalateResponsible) return;
    escalateCase(escalateModal.caseId, escalateResponsible);
    setToast(`Caso ${escalateModal.caseId} derivado a ${escalateResponsible}`);
    setEscalateModal(null);
    setEscalateResponsible('');
  };

  return (
    <div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Escalation modal */}
      {escalateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Derivar a agente</h3>
            <p className="text-sm text-gray-500 mb-4">
              Se generó el siguiente resumen del caso para el agente:
            </p>
            <pre className="text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 whitespace-pre-wrap text-gray-700 max-h-48 overflow-y-auto mb-4">
              {escalateModal.summary}
            </pre>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Asignar a
              </label>
              <select
                value={escalateResponsible}
                onChange={(e) => setEscalateResponsible(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {responsibles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setEscalateModal(null)}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDerive}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
              >
                Confirmar derivación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bot RRSS</h1>
          <p className="text-sm text-gray-500 mt-1">
            Reclamos recibidos y respondidos automáticamente por IA
          </p>
        </div>
        <button
          onClick={() => setShowSimulator((v) => !v)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition inline-flex items-center gap-2 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Simular mensaje
        </button>
      </div>

      {/* Simulator panel */}
      {showSimulator && (
        <div className="bg-white rounded-lg border border-blue-200 p-5 mb-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Simular mensaje entrante de RRSS
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Canal
              </label>
              <select
                value={simChannel}
                onChange={(e) => setSimChannel(e.target.value as Channel)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {RRSS_CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {CHANNEL_ICONS[ch]} {ch}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Usuario / Cliente
              </label>
              <input
                type="text"
                value={simClient}
                onChange={(e) => setSimClient(e.target.value)}
                placeholder={
                  simChannel === 'Instagram'
                    ? '@usuario_ejemplo'
                    : simChannel === 'WhatsApp'
                    ? '+51 999 999 999'
                    : 'Nombre del usuario'
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Mensaje del cliente
            </label>
            <textarea
              value={simMessage}
              onChange={(e) => setSimMessage(e.target.value)}
              rows={3}
              placeholder="Escribe el mensaje de reclamo del cliente..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-y"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={handleUseExample}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
            >
              Usar ejemplo aleatorio
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setShowSimulator(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSend}
                disabled={!simMessage.trim() || !simClient.trim()}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Enviar y registrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Channel filter */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-medium text-gray-500">Canal:</span>
        {['', ...RRSS_CHANNELS].map((ch) => (
          <button
            key={ch || 'all'}
            onClick={() => setChannelFilter(ch as Channel | '')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
              channelFilter === ch
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {ch ? `${CHANNEL_ICONS[ch]} ${ch}` : 'Todos'}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400">
          {rrssCases.length} caso{rrssCases.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Cases list */}
      {rrssCases.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">🤖</div>
          <p className="font-medium text-gray-600">Sin reclamos RRSS aún</p>
          <p className="text-sm mt-1">Simula un mensaje para ver el bot en acción</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rrssCases.map((c) => (
            <div
              key={c.id}
              className={`border rounded-lg p-4 ${
                CHANNEL_COLORS[c.channel] ?? 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-lg">{CHANNEL_ICONS[c.channel]}</span>
                    <span className="font-mono text-xs text-gray-500">{c.id}</span>
                    <span className="font-medium text-sm text-gray-900">{c.client}</span>
                    {c.isEscalated && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        👤 Derivado
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {c.description}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    {c.tipificacion && (
                      <span className="text-xs text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                        🏷 {c.tipificacion}
                      </span>
                    )}
                    <span className="text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                      ✅ Bot respondió
                    </span>
                    {c.responsible && (
                      <span className="text-xs text-gray-500">
                        👤 {c.responsible}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/chat/${c.id}`)}
                    className="text-xs bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition font-medium cursor-pointer"
                  >
                    Ver chat
                  </button>
                  {!c.isEscalated && (
                    <button
                      onClick={() => handleDerive(c.id)}
                      className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
                    >
                      Derivar →
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
