import React, { useState } from 'react';
import { Cpu, Lock, Mail, Building2, ArrowRight, Database, ShieldCheck, AlertCircle } from 'lucide-react';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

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
          setInfoMsg(
            'Cuenta creada. Revisa tu correo para confirmar el registro en Supabase y luego inicia sesión.'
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
      setError(err.message || 'No se pudo autenticar.');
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

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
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
