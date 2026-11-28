import React from 'react';
import { Calculator, MessageCircle, Edit3, Trash2 } from 'lucide-react';

/**
 * Ejemplo de Componente Visual Puro (Capa 1) alineado con MechFlow CNC CRM.
 * Recibe datos listos y callbacks; no accede a DbAdapter, Supabase ni localStorage.
 */
export const ClientTableRow = React.memo(function ClientTableRow({
  client,
  currency,
  statusStyles,
  formatCurrency,
  onOpenQuoter,
  onOpenWhatsApp,
  onEdit,
  onDelete,
}) {
  return (
    <tr className="hover:bg-slate-50/90 transition-colors group">
      <td className="py-3.5 px-4">
        <div className="font-semibold text-slate-900">{client.name}</div>
        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
          <span>{client.company}</span>
          <span className="text-slate-300">·</span>
          <span className="font-mono text-[11px]">{client.phone}</span>
        </div>
      </td>
      <td className="py-3.5 px-4">
        <div className="text-xs font-medium text-slate-800">
          {client.lastPart || 'Sin pieza asignada'}
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5">
          Actualizado: {client.updatedAt}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
          {client.source}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            statusStyles[client.status] || statusStyles.Activo
          }`}
        >
          {client.status}
        </span>
      </td>
      <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
        {formatCurrency(client.estimatedValue, currency)}
      </td>
      <td className="py-3.5 px-4">
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onOpenQuoter(client)}
            title="Cotizar pieza con IA"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition-colors"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Cotizar</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenWhatsApp(client, false)}
            title="Enviar WhatsApp"
            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(client)}
            title="Editar cliente"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(client.id)}
            title="Eliminar"
            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

