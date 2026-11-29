import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  MessageCircle,
  RefreshCw,
  Building2,
  Mail,
  Hash,
  LogOut,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { AuthService } from '../services/authService';

export default function PendingApprovalScreen({
  session,
  supabaseUrl,
  supabaseKey,
  onApproved,
  onEnterOfflineDemo,
  onSignOut,
  supportPhone = '573158291044', // Línea oficial de soporte/activación MechFlow
}) {
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState(null);

  const email = session?.user?.email || '';
  const workshopName = session?.user?.workshopName || 'Taller CNC';
  const userId = session?.user?.id || '';
  const shortId = userId ? userId.slice(0, 8).toUpperCase() : 'PENDING';

  const cleanPhone = String(supportPhone).replace(/[^\d]/g, '');
  const waMessage = encodeURIComponent(
    `¡Hola! Acabo de registrar mi taller "${workshopName}" (${email}) con folio #MF-${shortId} en MechFlow CRM y deseo activar mi suscripción o enviar mi soporte de pago.`
  );
  const waUrl = `https://wa.me/${cleanPhone}?text=${waMessage}`;

  const handleCheckStatus = async () => {
    setChecking(true);
    setCheckResult(null);
    try {
      const sub = await AuthService.getWorkshopSubscription(
        supabaseUrl,
        supabaseKey,
        session.access_token,
        userId,
        email
      );

      if (sub.status === 'active' || sub.isSuperadmin) {
        setCheckResult({ success: true, msg: '¡Tu cuenta ha sido aprobada con éxito! Redirigiendo...' });
        setTimeout(() => {
          onApproved(sub);
        }, 1200);
      } else {
        setCheckResult({
          success: false,
          msg: 'Tu cuenta aún está en revisión. Si ya realizaste el pago, por favor envía el comprobante por WhatsApp.',
        });
      }
    } catch {
      setCheckResult({
        success: false,
        msg: 'No se pudo verificar el estado en este momento. Intenta de nuevo en unos segundos.',
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-6">
        {/* Cabecera de Marca */}
        <div className="text-center space-y-2">
          <div className="h-14 w-14 rounded-2xl bg-amber-500/10 border border-amber-300 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
            <Clock className="h-7 w-7 text-amber-600 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            MechFlow CRM · Activación de Licencia
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Control de Acceso B2B para Talleres de Mecanizado CNC & CRM Industrial
          </p>
        </div>

        {/* Tarjeta Principal */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
          {/* Badge de Estado */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2.5">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
              </span>
              <div>
                <p className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                  Cuenta en Proceso de Activación
                </p>
                <p className="text-[11px] text-amber-800">
                  Esperando aprobación de suscripción por el Administrador
                </p>
              </div>
            </div>
            <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          </div>

          {/* Datos del Taller */}
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100 space-y-2.5 text-xs text-slate-600">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Building2 className="h-3.5 w-3.5" />
                Taller Registrado:
              </span>
              <span className="font-semibold text-slate-900">{workshopName}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                Correo de Contacto:
              </span>
              <span className="font-medium text-slate-900">{email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Hash className="h-3.5 w-3.5" />
                Folio de Solicitud:
              </span>
              <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                #MF-{shortId}
              </span>
            </div>
          </div>

          {/* Explicación de Valor */}
          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <p>
              Para mantener la seguridad y calidad del servicio, cada taller requiere la asignación de su
              licencia activa para sincronizar cotizaciones en la nube, clientes y automatización de WhatsApp.
            </p>
            <p className="text-[11px] text-slate-500">
              Si acabas de adquirir tu plan o deseas solicitar una prueba piloto para tu taller, comunícate
              directamente con soporte para habilitar tu acceso en minutos.
            </p>
          </div>

          {/* Feedback de Verificación */}
          {checkResult && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 ${
                checkResult.success
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-slate-100 border border-slate-200 text-slate-800'
              }`}
            >
              {checkResult.success ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Clock className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{checkResult.msg}</span>
            </div>
          )}

          {/* Botones de Acción */}
          <div className="space-y-3 pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 transition-all hover:scale-[1.01]"
            >
              <MessageCircle className="h-4 w-4" />
              Contactar por WhatsApp para Activar Taller
            </a>

            <button
              type="button"
              onClick={handleCheckStatus}
              disabled={checking}
              className="w-full py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              {checking ? 'Consultando en Supabase...' : 'Comprobar Estado de Aprobación'}
            </button>
          </div>

          {/* Opciones Secundarias */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={onEnterOfflineDemo}
              className="text-[11px] font-medium text-slate-600 hover:text-indigo-600 hover:underline flex items-center gap-1"
            >
              <Sparkles className="h-3 w-3 text-amber-500" />
              Explorar en Modo Demo Local
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="text-[11px] font-medium text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1"
            >
              <LogOut className="h-3 w-3" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
