// Ejemplo de Store Reactivo (Capa 3) listo para migrar desde src/App.jsx a Zustand + Supabase
// Respeta exactamente los contratos de datos de SUPABASE_SQL_SCHEMA y DbAdapter.

export interface CrmClient {
  id: string;
  name: string;
  company: string;
  phone: string;
  email?: string;
  source: 'WhatsApp Directo' | 'Referidos' | 'Cotizador Web' | 'Licitación B2B';
  status: 'Activo' | 'En negociación' | 'Perdido';
  stage: 'nuevo' | 'analisis_ia' | 'cotizado' | 'negociacion' | 'ganado' | 'perdido';
  estimatedValue: number;
  lastPart?: string;
  updatedAt: string;
}

export interface CncQuote {
  id: string;
  folio: string;
  clientId: string;
  clientName: string;
  company: string;
  partName: string;
  materialName: string;
  quantity: number;
  totalMachiningHours: number;
  totalMaterialKg: number;
  totalAmount: number;
  status: string;
  date: string;
}

/**
 * Patrón de actualización optimista para mover etapa en Pipeline Kanban
 * manteniendo sincronizados el estado de cliente, Dashboard y Supabase.
 */
export async function moveClientStageOptimistic(
  { clients, setClients, supabase, notify },
  clientId: string,
  newStage: CrmClient['stage']
): Promise<boolean> {
  const previousClients = clients;
  const nextStatus: CrmClient['status'] =
    newStage === 'perdido'
      ? 'Perdido'
      : newStage === 'ganado'
      ? 'Activo'
      : 'En negociación';

  // 1. Actualización optimista inmediata (< 16ms)
  setClients((prev: CrmClient[]) =>
    prev.map((c) =>
      c.id === clientId
        ? { ...c, stage: newStage, status: nextStatus, updatedAt: 'Ahora' }
        : c
    )
  );

  // 2. Sincronización en segundo plano si Supabase está conectado
  if (!supabase) return true;

  try {
    const { error } = await supabase
      .from('clients')
      .update({ stage: newStage, status: nextStatus })
      .eq('id', clientId);

    if (error) throw error;
    return true;
  } catch (err) {
    // 3. Rollback automático ante error de red o permisos
    setClients(previousClients);
    notify?.('No se pudo sincronizar la etapa con Supabase; cambios revertidos.', 'error');
    return false;
  }
}

