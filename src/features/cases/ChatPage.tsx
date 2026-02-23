import { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCases } from './CasesContext';
import { generateAgentSummary } from '../bot/botService';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Toast from '../../components/Toast';
import { formatDateTime } from '../../utils/formatters';

const CHANNEL_ICONS: Record<string, string> = {
  Instagram: '📸',
  Facebook: '📘',
  WhatsApp: '💬',
};

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { getCaseById, escalateCase, addMessage, responsibles } = useCases();
  const navigate = useNavigate();

  const [agentMessage, setAgentMessage] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateResponsible, setEscalateResponsible] = useState('');
  const [escalateSummary, setEscalateSummary] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const caseData = getCaseById(id ?? '');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [caseData?.messages.length]);

  if (!caseData) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-gray-900">Caso no encontrado</h2>
        <Link to="/rrss" className="inline-block mt-4 text-blue-600 hover:text-blue-800 font-medium">
          ← Volver a RRSS
        </Link>
      </div>
    );
  }

  const handleOpenEscalate = () => {
    const summary = generateAgentSummary(caseData);
    setEscalateSummary(summary);
    setEscalateResponsible(responsibles[0] ?? '');
    setShowEscalateModal(true);
  };

  const handleConfirmEscalate = () => {
    if (!escalateResponsible) return;
    escalateCase(caseData.id, escalateResponsible);
    setToast(`Caso derivado a ${escalateResponsible}`);
    setShowEscalateModal(false);
  };

  const handleSendAgentMessage = () => {
    if (!agentMessage.trim()) return;
    addMessage(caseData.id, {
      sender: 'agent',
      senderName: caseData.responsible ?? 'Agente',
      content: agentMessage.trim(),
    });
    setAgentMessage('');
  };

  return (
    <div className="max-w-3xl mx-auto">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Escalate modal */}
      {showEscalateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Derivar a agente</h3>
            <p className="text-sm text-gray-500 mb-4">Resumen generado por IA para el agente:</p>
            <pre className="text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 whitespace-pre-wrap text-gray-700 max-h-48 overflow-y-auto mb-4">
              {escalateSummary}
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
                onClick={() => setShowEscalateModal(false)}
                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmEscalate}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
              >
                Confirmar derivación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Back navigation */}
      <div className="mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
        >
          ← Volver
        </button>
      </div>

      {/* Case header */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-lg">{CHANNEL_ICONS[caseData.channel] ?? '💬'}</span>
              <span className="font-mono text-sm font-bold text-gray-900">{caseData.id}</span>
              <span className="text-gray-300">·</span>
              <span className="text-sm text-gray-600">{caseData.channel}</span>
              <StatusBadge status={caseData.status} />
            </div>
            <p className="font-medium text-gray-900">{caseData.client}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <PriorityBadge priority={caseData.priority} />
              {caseData.tipificacion && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                  🏷 {caseData.tipificacion}
                </span>
              )}
              {caseData.isEscalated && caseData.responsible && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200">
                  👤 Asignado a {caseData.responsible}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/case/${caseData.id}`}
              className="text-xs border border-gray-300 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Ver detalle
            </Link>
            {!caseData.isEscalated && (
              <button
                onClick={handleOpenEscalate}
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition font-medium cursor-pointer"
              >
                Derivar a agente ↗
              </button>
            )}
          </div>
        </div>

        {/* AI Summary banner (shown when escalated) */}
        {caseData.isEscalated && caseData.aiSummary && (
          <details className="mt-3 bg-purple-50 border border-purple-200 rounded-lg p-3">
            <summary className="text-xs font-medium text-purple-700 cursor-pointer">
              📋 Ver resumen IA generado para el agente
            </summary>
            <pre className="text-xs text-purple-800 mt-2 whitespace-pre-wrap leading-relaxed">
              {caseData.aiSummary}
            </pre>
          </details>
        )}
      </div>

      {/* Chat thread */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-4">
        <div className="border-b border-gray-100 px-4 py-3 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">
            Conversación ({caseData.messages.length} mensaje{caseData.messages.length !== 1 ? 's' : ''})
          </h2>
        </div>

        <div className="p-4 space-y-4 min-h-64 max-h-[480px] overflow-y-auto">
          {caseData.messages.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              Sin mensajes en este caso
            </p>
          ) : (
            caseData.messages.map((msg) => {
              const isClient = msg.sender === 'client';
              const isBot = msg.sender === 'bot';

              return (
                <div
                  key={msg.id}
                  className={`flex ${isClient ? 'justify-start' : 'justify-end'}`}
                >
                  <div className={`max-w-[80%] ${isClient ? '' : ''}`}>
                    <div className="flex items-center gap-1.5 mb-1">
                      {isClient && (
                        <span className="text-xs font-medium text-gray-600">
                          {msg.senderName}
                        </span>
                      )}
                      {isBot && (
                        <>
                          <span className="text-xs font-medium text-blue-600">
                            🤖 {msg.senderName}
                          </span>
                        </>
                      )}
                      {msg.sender === 'agent' && (
                        <span className="text-xs font-medium text-purple-600">
                          👤 {msg.senderName}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {formatDateTime(msg.timestamp)}
                      </span>
                    </div>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isClient
                          ? 'bg-gray-100 text-gray-800 rounded-tl-sm'
                          : isBot
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : 'bg-purple-600 text-white rounded-tr-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Agent reply box (only if escalated) */}
      {caseData.isEscalated && caseData.status !== 'Cerrado' && (
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <p className="text-xs font-medium text-purple-700 mb-2">
            💬 Responder como agente ({caseData.responsible ?? 'Agente'})
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={agentMessage}
              onChange={(e) => setAgentMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendAgentMessage()}
              placeholder="Escribe tu respuesta al cliente..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none"
            />
            <button
              onClick={handleSendAgentMessage}
              disabled={!agentMessage.trim()}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
