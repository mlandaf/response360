import { useState } from 'react';
import { useCases } from '../cases/CasesContext';
import Toast from '../../components/Toast';

export default function SettingsPage() {
  const { responsibles, updateResponsibles } = useCases();
  const [newName, setNewName] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    if (responsibles.includes(name)) {
      setToast('Este responsable ya existe');
      return;
    }
    updateResponsibles([...responsibles, name]);
    setNewName('');
    setToast(`"${name}" agregado como responsable`);
  };

  const handleRemove = (name: string) => {
    updateResponsibles(responsibles.filter((r) => r !== name));
    setToast(`"${name}" eliminado`);
  };

  const handleClearData = () => {
    if (window.confirm('¿Estás seguro? Esto eliminará TODOS los datos y recargará la página.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gestión de responsables y datos
        </p>
      </div>

      {/* Responsables */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Responsables
        </h2>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Nombre del responsable"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition cursor-pointer"
          >
            Agregar
          </button>
        </div>

        <div className="space-y-2">
          {responsibles.map((r) => (
            <div
              key={r}
              className="flex items-center justify-between bg-gray-50 px-4 py-2.5 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-600">
                    {r[0]}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900">{r}</span>
              </div>
              <button
                onClick={() => handleRemove(r)}
                className="text-red-500 hover:text-red-700 text-sm transition cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          ))}
          {responsibles.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              No hay responsables configurados
            </p>
          )}
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-lg border border-red-200 p-6">
        <h2 className="text-lg font-semibold text-red-600 mb-2">
          Zona de peligro
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Eliminar todos los datos y regenerar los datos de ejemplo.
        </p>
        <button
          onClick={handleClearData}
          className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition cursor-pointer"
        >
          Reiniciar todos los datos
        </button>
      </div>
    </div>
  );
}
