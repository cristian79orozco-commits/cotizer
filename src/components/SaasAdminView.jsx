import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Calendar,
  MessageCircle,
  Sparkles,
  AlertCircle,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { AuthService } from '../services/authService';

export default function SaasAdminView({ session, supabaseUrl, supabaseKey }) {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'active' | 'suspended'
  const [updatingId, setUpdatingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const loadWorkshops = async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setError('');
    try {
      const data = await AuthService.listAllWorkshops(
        supabaseUrl,
        supabaseKey,
        session.access_token
      );
      setWorkshops(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar los talleres desde Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkshops();
  }, [session?.access_token]);

  const handleUpdateStatus = async (workshopId, newStatus, durationDays = 30) => {
    setUpdatingId(workshopId);
    setSuccessMsg('');
    setError('');
    try {
      let validUntil = null;
      if (newStatus === 'active') {
        if (durationDays === 'forever') {
          validUntil = new Date(Date.now() + 10 * 365 * 86400000).toISOString();
        } else {
          validUntil = new Date(Date.now() + Number(durationDays) * 86400000).toISOString();
        }
      }

      await AuthService.updateSubscription(
        supabaseUrl,
        supabaseKey,
        session.access_token,
        workshopId,
        {
          status: newStatus,
          validUntil,
        }
      );

      setWorkshops((prev) =>
        prev.map((w) =>
          w.id === workshopId
            ? { ...w, subscription_status: newStatus, subscription_until: validUntil }
            : w
        )
      );

      setSuccessMsg(`Taller actualizado exitosamente a estado: ${newStatus.toUpperCase()}`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el taller.');
    } finally {
      setUpdatingId(null);
    }
  };

  const metrics = useMemo(() => {
    const total = workshops.length;
    const pending = workshops.filter(
      (w) => !w.subscription_status || w.subscription_status === 'pending_approval'
    ).length;
    const active = workshops.filter((w) => w.subscription_status === 'active').length;
    const suspended = workshops.filter((w) => w.subscription_status === 'suspended').length;
    return { total, pending, active, suspended };
  }, [workshops]);

  const filteredWorkshops = useMemo(() => {
    return workshops.filter((w) => {
      const name = String(w.name || '').toLowerCase();
      const email = String(w.email || '').toLowerCase();
      const city = String(w.city || '').toLowerCase();
      const nit = String(w.nit || '').toLowerCase();
      const q = searchTerm.toLowerCase().trim();

      const matchesSearch = !q || name.includes(q) || email.includes(q) || city.includes(q) || nit.includes(q);

      const status = w.subscription_status || 'pending_approval';
      const matchesFilter =
        statusFilter === 'all' ||
        (statusFilter === 'pending' && status === 'pending_approval') ||
        (statusFilter === 'active' && status === 'active') ||
        (statusFilter === 'suspended' && status === 'suspended');

      return matchesSearch && matchesFilter;
    });
  }, [workshops, searchTerm, statusFilter]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Sin límite';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Gestión de Licencias y Suscripciones SaaS
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Panel exclusivo de Superadmin para aprobar, renovar o suspender talleres en MechFlow CRM
          </p>
        </div>

        <button
          type="button"
          onClick={loadWorkshops}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 shadow-xs transition-colors self-start sm:self-auto disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Actualizando...' : 'Recargar Lista'}
        </button>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Talleres Registrados</p>
          <p className="text-2xl font-bold text-slate-900">{metrics.total}</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-amber-900">Pendientes de Aprobación</p>
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <p className="text-2xl font-bold text-amber-950">{metrics.pending}</p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 shadow-xs space-y-1">
          <p className="text-xs font-semibold text-emerald-900">Licencias Activas</p>
          <p className="text-2xl font-bold text-emerald-950">{metrics.active}</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 shadow-xs space-y-1">
          <p className="text-xs font-semibold text-rose-900">Suspendidas / Vencidas</p>
          <p className="text-2xl font-bold text-rose-950">{metrics.suspended}</p>
        </div>
      </div>

      {/* Alertas */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por taller, email, ciudad o NIT..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-slate-400 flex items-center gap-1 pr-1">
            <Filter className="h-3 w-3" /> Estado:
          </span>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos ({metrics.total})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              statusFilter === 'pending'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            Pendientes ({metrics.pending})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              statusFilter === 'active'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            Activos ({metrics.active})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('suspended')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              statusFilter === 'suspended'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
            }`}
          >
            Suspendidos ({metrics.suspended})
          </button>
        </div>
      </div>

      {/* Lista de Talleres */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredWorkshops.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Building2 className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No se encontraron talleres</p>
            <p className="text-xs text-slate-500">
              No hay registros que coincidan con la búsqueda o filtro aplicado.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredWorkshops.map((w) => {
              const status = w.subscription_status || 'pending_approval';
              const isPending = status === 'pending_approval';
              const isActive = status === 'active';
              const isSuspended = status === 'suspended';
              const isUpdating = updatingId === w.id;

              return (
                <div
                  key={w.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  {/* Datos del Taller */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {w.name || 'Taller sin nombre'}
                      </h3>
                      {isPending && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          PENDIENTE APROBACIÓN
                        </span>
                      )}
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          ACTIVO ({w.subscription_plan || 'Standard'})
                        </span>
                      )}
                      {isSuspended && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                          <XCircle className="h-2.5 w-2.5" />
                          SUSPENDIDO
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>Correo: <strong className="text-slate-700">{w.email || 'N/A'}</strong></span>
                      {w.city && <span>Ciudad: <strong className="text-slate-700">{w.city}</strong></span>}
                      {w.nit && <span>NIT: <strong className="text-slate-700">{w.nit}</strong></span>}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Vigencia: <strong className="text-slate-700">{formatDate(w.subscription_until)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Acciones de Licenciamiento */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Botón WhatsApp si tiene teléfono */}
                    {w.phone && (
                      <a
                        href={`https://wa.me/${String(w.phone).replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                          `¡Hola ${w.name}! Te escribo de MechFlow CRM respecto al estado de tu licencia.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold flex items-center gap-1"
                        title="Contactar al taller por WhatsApp"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    )}

                    {/* Acciones Rápidas */}
                    {isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(w.id, 'active', 30)}
                          disabled={isUpdating}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs disabled:opacity-60 transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isUpdating ? 'Activando...' : 'Aprobar 1 Mes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(w.id, 'active', 365)}
                          disabled={isUpdating}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs disabled:opacity-60 transition-colors"
                        >
                          Aprobar 1 Año
                        </button>
                      </>
                    )}

                    {isActive && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(w.id, 'active', 30)}
                          disabled={isUpdating}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                          title="Renovar por 30 días adicionales"
                        >
                          +30 Días
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(w.id, 'suspended')}
                          disabled={isUpdating}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium border border-rose-200 transition-colors"
                        >
                          Suspender
                        </button>
                      </>
                    )}

                    {isSuspended && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(w.id, 'active', 30)}
                        disabled={isUpdating}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs disabled:opacity-60 transition-colors"
                      >
                        Reactivar (30 Días)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
