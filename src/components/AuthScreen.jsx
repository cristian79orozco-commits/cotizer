import React, { useState } from 'react';
import { Cpu, Lock, Mail, Building2, ArrowRight, Database, ShieldCheck, AlertCircle, RefreshCw, HelpCircle, CheckCircle2 } from 'lucide-react';
import { AuthService } from '../services/authService';

export default function AuthScreen({
  defaultSupabaseUrl = '',
  defaultSupabaseKey = '',
  onAuthenticated,
  onEnterOfflineDemo,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workshopName, setWorkshopName] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState(defaultSupabaseUrl);
  const [supabaseKey, setSupabaseKey] = useState(defaultSupabaseKey);
  const [showAdvancedDb, setShowAdvancedDb] = useState(!defaultSupabaseUrl || !defaultSupabaseKey);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendFeedback, setResendFeedback] = useState('');

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setError('Ingresa el correo para reenviar la confirmación.');
      return;
    }
    setResendingEmail(true);
    setResendFeedback('');
    try {
      await AuthService.resendConfirmation(supabaseUrl, supabaseKey, email);
      setResendFeedback('¡Correo de confirmación reenviado! Revisa tu bandeja de entrada o carpeta Spam.');
    } catch (err) {
      setResendFeedback(err.message || 'No se pudo reenviar el correo.');
    } finally {
      setResendingEmail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setEmailNotConfirmed(false);
    setResendFeedback('');

    if (!supabaseUrl.trim() || !supabaseKey.trim()) {
      setShowAdvancedDb(true);
      setError('Configura la Project URL y API Key de Supabase para autenticar el taller.');
      return;
    }
    if (!email.trim() || password.length < 6) {
      setError('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const session = await AuthService.signIn(supabaseUrl, supabaseKey, email, password);
        onAuthenticated(session, { supabaseUrl: supabaseUrl.trim(), supabaseAnonKey: supabaseKey.trim() });
      } else {
        if (!workshopName.trim()) {
          setError('Ingresa el nombre del taller o empresa.');
          setLoading(false);
          return;
        }
        const res = await AuthService.signUp(
          supabaseUrl,
          supabaseKey,
          email,
          password,
          workshopName
        );
        if (res.needsEmailConfirmation) {
          setEmailNotConfirmed(true);
          setInfoMsg(
            'Cuenta registrada con éxito en Supabase. Requiere confirmación por correo antes del primer acceso.'
          );
          setMode('login');
        } else if (res.session) {
          onAuthenticated(res.session, {
            supabaseUrl: supabaseUrl.trim(),
            supabaseAnonKey: supabaseKey.trim(),
            workshopName: workshopName.trim(),
          });
        }
      }
    } catch (err) {
      if (err.code === 'email_not_confirmed' || /email not confirmed/i.test(err.message)) {
        setEmailNotConfirmed(true);
        setError('El correo aún no ha sido verificado en Supabase.');
      } else {
        setEmailNotConfirmed(false);
        setError(err.message || 'No se pudo autenticar.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        {/* Marca */}
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Cpu className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            MechFlow CRM · Acceso Administrador
          </h1>
          <p className="text-xs text-slate-500">
            Inicia sesión para gestionar tus clientes, cotizaciones CNC, PDF y WhatsApp en la nube
          </p>
        </div>

        {/* Tarjeta Principal */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Registrar Taller
            </button>
          </div>

          {error && !emailNotConfirmed && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && !emailNotConfirmed && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {emailNotConfirmed && (
            <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-900 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-950">
                    Tu correo requiere confirmación en Supabase
                  </p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    El usuario fue creado en Supabase, pero tiene la confirmación obligatoria activa. Debes confirmar el correo enviado a <strong className="font-semibold text-amber-950">{email || 'tu bandeja'}</strong> antes de iniciar sesión.
                  </p>
                </div>
              </div>

              {/* Botón reenviar correo */}
              <div className="pt-0.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resendingEmail}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold flex items-center gap-1.5 disabled:opacity-60 transition-colors shadow-xs"
                >
                  <RefreshCw className={`h-3 w-3 ${resendingEmail ? 'animate-spin' : ''}`} />
                  {resendingEmail ? 'Reenviando...' : 'Reenviar correo de confirmación'}
                </button>
              </div>

              {resendFeedback && (
                <p className="text-[11px] font-medium text-emerald-800 bg-emerald-50/90 p-2 rounded-lg border border-emerald-200">
                  {resendFeedback}
                </p>
              )}

              {/* Guía rápida para entrar de inmediato */}
              <div className="mt-2 pt-2 border-t border-amber-200/80 text-[11px] text-amber-900 space-y-1">
                <p className="font-semibold flex items-center gap-1 text-amber-950">
                  <HelpCircle className="h-3.5 w-3.5 text-amber-700" />
                  ¿Cómo ingresar de inmediato sin esperar el correo?
                </p>
                <div className="space-y-1.5 pl-0.5 text-[11px] text-amber-900/90 leading-relaxed">
                  <p>
                    <strong>Opción A (Recomendada para producción):</strong> En tu panel de Supabase ve a <em>Authentication → Providers → Email</em>, desmarca <strong>"Confirm email"</strong> y guarda. Así los usuarios entran directamente al registrarse.
                  </p>
                  <p>
                    <strong>Opción B (Confirmar ya este usuario):</strong> En Supabase ve a <em>Authentication → Users</em>, busca <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-950 font-mono text-[10px]">{email || 'tu correo'}</code>, haz clic en (...) y selecciona <strong>"Confirm user"</strong>. Luego haz clic abajo en <em>"Ingresar al CRM del Taller"</em>.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre del Taller / Empresa
                </label>
                <div className="relative">
                  <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={workshopName}
                    onChange={(e) => setWorkshopName(e.target.value)}
                    placeholder="Ej. Mecanizados del Valle S.A.S."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Correo del Administrador
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@tutaller.co"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Conexión Supabase */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAdvancedDb((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-indigo-600"
              >
                <Database className="h-3.5 w-3.5" />
                {showAdvancedDb
                  ? 'Ocultar credenciales Supabase'
                  : supabaseUrl
                  ? 'Base de datos Supabase conectada ✓ (Editar)'
                  : 'Configurar URL y API Key de Supabase'}
              </button>

              {showAdvancedDb && (
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Supabase Project URL
                    </label>
                    <input
                      type="url"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value)}
                      placeholder="https://xxxxx.supabase.co"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Supabase Publishable / Anon Key
                    </label>
                    <input
                      type="password"
                      value={supabaseKey}
                      onChange={(e) => setSupabaseKey(e.target.value)}
                      placeholder="sb_publishable_..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition-colors"
            >
              {loading
                ? 'Verificando acceso...'
                : mode === 'login'
                ? 'Ingresar al CRM del Taller'
                : 'Crear Cuenta de Administrador'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onEnterOfflineDemo}
              className="text-[11px] font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2"
            >
              Entrar sin cuenta (Modo Demo Local)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
