import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useCases } from './CasesContext';
import type { CaseStatus, Priority } from '../../types';
import SummaryCards from './components/SummaryCards';
import CaseFilters from './components/CaseFilters';
import CaseTable from './components/CaseTable';
import Toast from '../../components/Toast';

export default function DashboardPage() {
  const { cases, responsibles, loaded, changeStatus, assignResponsible } =
    useCases();

  const [statusFilter, setStatusFilter] = useState<CaseStatus | ''>('');
  const [responsibleFilter, setResponsibleFilter] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | ''>('');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const now = new Date();
    const searchLower = search.toLowerCase();

    return cases.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;

      if (responsibleFilter === '__none__' && c.responsible !== null) return false;
      if (responsibleFilter && responsibleFilter !== '__none__' && c.responsible !== responsibleFilter)
        return false;

      if (priorityFilter && c.priority !== priorityFilter) return false;

      if (dateRange !== 'all') {
        const caseDate = new Date(c.date);
        if (dateRange === 'today') {
          if (caseDate.toDateString() !== now.toDateString()) return false;
        } else {
          const days = parseInt(dateRange);
          const cutoff = new Date(now);
          cutoff.setDate(cutoff.getDate() - days);
          if (caseDate < cutoff) return false;
        }
      }

      if (searchLower) {
        const haystack =
          `${c.id} ${c.client} ${c.description}`.toLowerCase();
        if (!haystack.includes(searchLower)) return false;
      }

      return true;
    });
  }, [cases, statusFilter, responsibleFilter, dateRange, search, priorityFilter]);

  const handleChangeStatus = useCallback(
    (id: string, status: CaseStatus) => {
      changeStatus(id, status);
      setToast(`Estado actualizado a "${status}"`);
    },
    [changeStatus]
  );

  const handleAssignResponsible = useCallback(
    (id: string, responsible: string | null) => {
      assignResponsible(id, responsible);
      setToast(`Responsable ${responsible ? `asignado: ${responsible}` : 'removido'}`);
    },
    [assignResponsible]
  );

  if (!loaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel de Reclamos</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gestión centralizada de todos los casos
          </p>
        </div>
        <Link
          to="/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition inline-flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Reclamo
        </Link>
      </div>

      <SummaryCards cases={cases} />

      <CaseFilters
        statusFilter={statusFilter}
        responsibleFilter={responsibleFilter}
        dateRange={dateRange}
        search={search}
        priorityFilter={priorityFilter}
        responsibles={responsibles}
        onStatusChange={setStatusFilter}
        onResponsibleChange={setResponsibleFilter}
        onDateRangeChange={setDateRange}
        onSearchChange={setSearch}
        onPriorityChange={setPriorityFilter}
      />

      <p className="text-xs text-gray-500 mb-2">
        Mostrando {filtered.length} de {cases.length} reclamos
      </p>

      <CaseTable
        cases={filtered}
        responsibles={responsibles}
        onChangeStatus={handleChangeStatus}
        onAssignResponsible={handleAssignResponsible}
      />
    </div>
  );
}
