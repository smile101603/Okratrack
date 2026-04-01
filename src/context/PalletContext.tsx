import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { pallets as initialPallets, intakeBatches as initialBatches, type Pallet, type PalletStage, type PalletStatus, type IntakeBatch, type UserRole, type BoxType } from '@/data/mockData';
import { toast } from 'sonner';

// Extended pallet state type matching new state machine
export type PalletState =
  | 'RECEIVED'
  | 'PACKED'
  | 'IN_PRECOOLING'
  | 'BLOCKED'
  | 'READY_FOR_COLD_STORAGE'
  | 'IN_COLD_STORAGE'
  | 'READY_FOR_EXPORT'
  | 'EXPORTED';

export interface StateTransition {
  from: PalletState;
  to: PalletState;
  timestamp: string;
  operator: string;
  note?: string;
}

export interface EnhancedPallet extends Omit<Pallet, 'stage' | 'status'> {
  state: PalletState;
  stateHistory: StateTransition[];
  // Keep legacy fields for compatibility
  stage: PalletStage;
  status: PalletStatus;
}

// Map old stages to new states
function mapStageToState(stage: PalletStage, status: PalletStatus): PalletState {
  if (status === 'blocked') return 'BLOCKED';
  switch (stage) {
    case 'intake': return 'RECEIVED';
    case 'packed': return 'PACKED';
    case 'pre-cooling': return 'IN_PRECOOLING';
    case 'cold-storage': return 'IN_COLD_STORAGE';
    case 'ready': return 'READY_FOR_EXPORT';
    case 'exported': return 'EXPORTED';
  }
}

function mapStateToStage(state: PalletState): PalletStage {
  switch (state) {
    case 'RECEIVED': return 'intake';
    case 'PACKED': return 'packed';
    case 'IN_PRECOOLING': return 'pre-cooling';
    case 'BLOCKED': return 'pre-cooling';
    case 'READY_FOR_COLD_STORAGE': return 'pre-cooling';
    case 'IN_COLD_STORAGE': return 'cold-storage';
    case 'READY_FOR_EXPORT': return 'ready';
    case 'EXPORTED': return 'exported';
  }
}

function mapStateToStatus(state: PalletState, hasOverrides: boolean): PalletStatus {
  if (state === 'BLOCKED') return 'blocked';
  if (hasOverrides) return 'overridden';
  if (state === 'IN_PRECOOLING' || state === 'PACKED' || state === 'RECEIVED') return 'in-progress';
  return 'compliant';
}

export const STATE_LABELS: Record<PalletState, string> = {
  RECEIVED: 'Recibido',
  PACKED: 'Empacado',
  IN_PRECOOLING: 'En Pre-enfriamiento',
  BLOCKED: 'Bloqueado',
  READY_FOR_COLD_STORAGE: 'Listo para Cámara Fría',
  IN_COLD_STORAGE: 'En Cámara Fría',
  READY_FOR_EXPORT: 'Listo para Exportar',
  EXPORTED: 'Exportado',
};

export const STATE_COLORS: Record<PalletState, string> = {
  RECEIVED: 'info',
  PACKED: 'info',
  IN_PRECOOLING: 'warning',
  BLOCKED: 'blocked',
  READY_FOR_COLD_STORAGE: 'ok',
  IN_COLD_STORAGE: 'info',
  READY_FOR_EXPORT: 'ok',
  EXPORTED: 'ok',
};

// Business rules
const REQUIRED_TEMP = 42; // °F
const MIN_PRECOOLING_TIME = 90; // minutes

function now(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 16);
}

// Initialize pallets from mock data
function initializePallets(): EnhancedPallet[] {
  return initialPallets.map(p => {
    const state = mapStageToState(p.stage, p.status);
    const stateHistory: StateTransition[] = p.events.map((ev, i) => ({
      from: i === 0 ? 'RECEIVED' : mapStageToState(p.events[i - 1].stage, 'in-progress'),
      to: mapStageToState(ev.stage, i === p.events.length - 1 ? p.status : 'in-progress'),
      timestamp: ev.timestamp,
      operator: ev.operator || 'Sistema',
      note: ev.note,
    }));
    return {
      ...p,
      state,
      stateHistory,
      stage: mapStateToStage(state),
      status: mapStateToStatus(state, p.overrides.length > 0),
    };
  });
}

interface PalletContextType {
  pallets: EnhancedPallet[];
  batches: IntakeBatch[];
  // State transitions
  transitionPallet: (palletId: string, action: string, operator: string, note?: string) => { success: boolean; error?: string };
  overridePallet: (palletId: string, supervisor: string, reason: string) => void;
  evaluatePrecooling: (palletId: string) => void;
  // Simulation
  simulateTempDrop: (palletId: string, degrees: number) => void;
  simulateTimePassing: (minutes: number) => void;
  simulateNewBlockedPallet: () => void;
  simulateCompliantPallet: () => void;
  resetDemo: () => void;
  // Queries
  getBlockedPallets: () => EnhancedPallet[];
  getPalletsByState: (state: PalletState) => EnhancedPallet[];
  getBottlenecks: () => { state: PalletState; count: number; label: string }[];
  // Create from workflow
  createPalletFromBatches: (batchIds: string[], boxType: BoxType, operator: string) => EnhancedPallet;
  registerIntake: (batch: Omit<IntakeBatch, 'id' | 'voucherNumber'>) => IntakeBatch;
}

const PalletContext = createContext<PalletContextType | null>(null);

export function PalletProvider({ children }: { children: ReactNode }) {
  const [pallets, setPallets] = useState<EnhancedPallet[]>(initializePallets);
  const [batches, setBatches] = useState<IntakeBatch[]>([...initialBatches]);

  // Auto-evaluate pre-cooling pallets every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPallets(prev => prev.map(p => {
        if (p.state !== 'IN_PRECOOLING') return p;
        const tempOk = p.currentTemp <= REQUIRED_TEMP;
        const timeOk = p.preCoolingElapsed >= MIN_PRECOOLING_TIME;
        if (tempOk && timeOk) {
          const newState: PalletState = 'READY_FOR_COLD_STORAGE';
          return {
            ...p,
            state: newState,
            stage: mapStateToStage(newState),
            status: 'compliant',
            stateHistory: [...p.stateHistory, {
              from: 'IN_PRECOOLING',
              to: newState,
              timestamp: now(),
              operator: 'Sistema Automático',
              note: `Temp ${p.currentTemp}°F ≤ ${REQUIRED_TEMP}°F, Tiempo ${p.preCoolingElapsed} min ≥ ${MIN_PRECOOLING_TIME} min`,
            }],
            events: [...p.events, {
              stage: 'pre-cooling' as PalletStage,
              timestamp: now(),
              operator: 'Sistema Automático',
              note: '✅ Cumplimiento verificado automáticamente',
            }],
          };
        }
        // Auto-block if conditions not met and enough time has passed for evaluation
        if (!tempOk || !timeOk) {
          const reasons: string[] = [];
          if (!tempOk) reasons.push(`Temperatura sobre umbral (${p.currentTemp}°F > ${REQUIRED_TEMP}°F)`);
          if (!timeOk) reasons.push(`Tiempo insuficiente (${p.preCoolingElapsed} min < ${MIN_PRECOOLING_TIME} min)`);
          // Only block if not already evaluated recently
          if (p.status !== 'blocked') {
            return {
              ...p,
              state: 'BLOCKED',
              stage: 'pre-cooling',
              status: 'blocked',
              blockReason: reasons.join(' · '),
              stateHistory: [...p.stateHistory, {
                from: 'IN_PRECOOLING',
                to: 'BLOCKED',
                timestamp: now(),
                operator: 'Sistema Automático',
                note: reasons.join(' · '),
              }],
            };
          }
        }
        return p;
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const transitionPallet = useCallback((palletId: string, action: string, operator: string, note?: string): { success: boolean; error?: string } => {
    let result = { success: false, error: '' };
    
    setPallets(prev => prev.map(p => {
      if (p.id !== palletId) return p;

      const validTransitions: Record<PalletState, PalletState[]> = {
        RECEIVED: ['PACKED'],
        PACKED: ['IN_PRECOOLING'],
        IN_PRECOOLING: ['READY_FOR_COLD_STORAGE', 'BLOCKED'],
        BLOCKED: [], // Only via override
        READY_FOR_COLD_STORAGE: ['IN_COLD_STORAGE'],
        IN_COLD_STORAGE: ['READY_FOR_EXPORT'],
        READY_FOR_EXPORT: ['EXPORTED'],
        EXPORTED: [],
      };

      let targetState: PalletState;
      switch (action) {
        case 'pack': targetState = 'PACKED'; break;
        case 'start-precooling': targetState = 'IN_PRECOOLING'; break;
        case 'move-cold-storage': targetState = 'IN_COLD_STORAGE'; break;
        case 'mark-ready': targetState = 'READY_FOR_EXPORT'; break;
        case 'export': targetState = 'EXPORTED'; break;
        case 'evaluate': {
          // Check compliance
          const tempOk = p.currentTemp <= REQUIRED_TEMP;
          const timeOk = p.preCoolingElapsed >= MIN_PRECOOLING_TIME;
          if (tempOk && timeOk) {
            targetState = 'READY_FOR_COLD_STORAGE';
          } else {
            targetState = 'BLOCKED';
          }
          break;
        }
        default:
          result = { success: false, error: 'Acción no reconocida' };
          return p;
      }

      if (!validTransitions[p.state]?.includes(targetState)) {
        result = { success: false, error: `No se puede pasar de ${STATE_LABELS[p.state]} a ${STATE_LABELS[targetState]}` };
        return p;
      }

      // For move to cold storage, enforce rules
      if (targetState === 'IN_COLD_STORAGE' && p.state === 'READY_FOR_COLD_STORAGE') {
        // Allowed
      } else if (action === 'move-cold-storage' && p.state !== 'READY_FOR_COLD_STORAGE') {
        result = { success: false, error: 'El pallet debe estar listo para cámara fría antes de moverlo' };
        return p;
      }

      let blockReason = p.blockReason;
      if (targetState === 'BLOCKED') {
        const reasons: string[] = [];
        if (p.currentTemp > REQUIRED_TEMP) reasons.push(`Temperatura sobre umbral (${p.currentTemp}°F > ${REQUIRED_TEMP}°F)`);
        if (p.preCoolingElapsed < MIN_PRECOOLING_TIME) reasons.push(`Tiempo insuficiente (${p.preCoolingElapsed} min < ${MIN_PRECOOLING_TIME} min)`);
        blockReason = reasons.join(' · ');
      }

      result = { success: true, error: '' };
      toast.success(`Pallet ${palletId}: ${STATE_LABELS[targetState]}`);

      return {
        ...p,
        state: targetState,
        stage: mapStateToStage(targetState),
        status: mapStateToStatus(targetState, p.overrides.length > 0),
        blockReason,
        stateHistory: [...p.stateHistory, {
          from: p.state,
          to: targetState,
          timestamp: now(),
          operator,
          note,
        }],
        events: [...p.events, {
          stage: mapStateToStage(targetState),
          timestamp: now(),
          operator,
          note,
        }],
      };
    }));

    return result;
  }, []);

  const overridePallet = useCallback((palletId: string, supervisor: string, reason: string) => {
    setPallets(prev => prev.map(p => {
      if (p.id !== palletId || p.state !== 'BLOCKED') return p;
      const newState: PalletState = 'READY_FOR_COLD_STORAGE';
      toast.warning(`Bloqueo anulado por ${supervisor}: ${palletId}`);
      return {
        ...p,
        state: newState,
        stage: mapStateToStage(newState),
        status: 'overridden',
        blockReason: null,
        overrides: [...p.overrides, { timestamp: now(), supervisor, reason }],
        stateHistory: [...p.stateHistory, {
          from: 'BLOCKED',
          to: newState,
          timestamp: now(),
          operator: supervisor,
          note: `ANULACIÓN: ${reason}`,
        }],
        events: [...p.events, {
          stage: 'pre-cooling' as PalletStage,
          timestamp: now(),
          operator: supervisor,
          note: `⚠️ Bloqueo anulado: ${reason}`,
        }],
      };
    }));
  }, []);

  const evaluatePrecooling = useCallback((palletId: string) => {
    transitionPallet(palletId, 'evaluate', 'Sistema');
  }, [transitionPallet]);

  const simulateTempDrop = useCallback((palletId: string, degrees: number) => {
    setPallets(prev => prev.map(p => {
      if (p.id !== palletId) return p;
      const newTemp = Math.max(38, p.currentTemp - degrees);
      toast.info(`${palletId}: Temp ${p.currentTemp}°F → ${newTemp.toFixed(1)}°F`);
      return { ...p, currentTemp: parseFloat(newTemp.toFixed(1)) };
    }));
  }, []);

  const simulateTimePassing = useCallback((minutes: number) => {
    setPallets(prev => prev.map(p => {
      if (p.state === 'IN_PRECOOLING' || p.state === 'BLOCKED') {
        const newElapsed = p.preCoolingElapsed + minutes;
        // Also gradually drop temp
        const tempDrop = minutes * 0.08; // Roughly 0.08°F per minute
        const newTemp = Math.max(38, p.currentTemp - tempDrop);
        return {
          ...p,
          preCoolingElapsed: newElapsed,
          currentTemp: parseFloat(newTemp.toFixed(1)),
        };
      }
      return p;
    }));
    toast.info(`Simulados ${minutes} minutos de enfriamiento`);
  }, []);

  const simulateNewBlockedPallet = useCallback(() => {
    const id = `PK-${Date.now().toString().slice(-6)}-BLK`;
    const producers = ['Finca Santa Lucía', 'Valle Fresh Produce', 'AgroVerde Honduras'];
    const farms = ['Choluteca North Plot', 'Comayagua Valley Plot', 'El Paraíso East Field'];
    const idx = Math.floor(Math.random() * 3);
    const newPallet: EnhancedPallet = {
      id,
      batchIds: [`BT-SIM-${Date.now().toString().slice(-4)}`],
      producerName: producers[idx],
      farm: farms[idx],
      boxType: '7kg',
      boxCount: 80,
      expectedWeight: 560,
      state: 'BLOCKED',
      stage: 'pre-cooling',
      status: 'blocked',
      currentTemp: 47.5 + Math.random() * 3,
      roomTemp: 38.2,
      preCoolingStart: now(),
      preCoolingElapsed: Math.floor(Math.random() * 40) + 10,
      minPreCoolingTime: MIN_PRECOOLING_TIME,
      requiredTemp: REQUIRED_TEMP,
      blockReason: 'Temperatura sobre umbral y tiempo insuficiente de pre-enfriamiento',
      packedBy: 'Equipo Línea 1',
      packedAt: now(),
      packingLine: 'Línea 1',
      shipmentRef: null,
      events: [
        { stage: 'intake', timestamp: now(), operator: 'Luis Aguilar' },
        { stage: 'packed', timestamp: now(), operator: 'Equipo Línea 1' },
        { stage: 'pre-cooling', timestamp: now(), operator: 'Carlos Rivas' },
      ],
      overrides: [],
      stateHistory: [
        { from: 'RECEIVED', to: 'PACKED', timestamp: now(), operator: 'Sistema' },
        { from: 'PACKED', to: 'IN_PRECOOLING', timestamp: now(), operator: 'Carlos Rivas' },
        { from: 'IN_PRECOOLING', to: 'BLOCKED', timestamp: now(), operator: 'Sistema Automático', note: 'Temperatura y tiempo no conformes' },
      ],
    };
    newPallet.currentTemp = parseFloat(newPallet.currentTemp.toFixed(1));
    setPallets(prev => [newPallet, ...prev]);
    toast.error(`🚨 Nuevo pallet BLOQUEADO: ${id}`);
  }, []);

  const simulateCompliantPallet = useCallback(() => {
    const id = `PK-${Date.now().toString().slice(-6)}-OK`;
    const newPallet: EnhancedPallet = {
      id,
      batchIds: [`BT-SIM-${Date.now().toString().slice(-4)}`],
      producerName: 'Orgánica Lempira',
      farm: 'La Esperanza Highland',
      boxType: '5kg',
      boxCount: 80,
      expectedWeight: 400,
      state: 'READY_FOR_COLD_STORAGE',
      stage: 'pre-cooling',
      status: 'compliant',
      currentTemp: 41.2,
      roomTemp: 38.0,
      preCoolingStart: now(),
      preCoolingElapsed: 105,
      minPreCoolingTime: MIN_PRECOOLING_TIME,
      requiredTemp: REQUIRED_TEMP,
      blockReason: null,
      packedBy: 'Equipo Línea 2',
      packedAt: now(),
      packingLine: 'Línea 2',
      shipmentRef: null,
      events: [
        { stage: 'intake', timestamp: now(), operator: 'Sandra Mejía' },
        { stage: 'packed', timestamp: now(), operator: 'Equipo Línea 2' },
        { stage: 'pre-cooling', timestamp: now(), operator: 'Carlos Rivas', note: '✅ Cumplimiento verificado' },
      ],
      overrides: [],
      stateHistory: [
        { from: 'RECEIVED', to: 'PACKED', timestamp: now(), operator: 'Sistema' },
        { from: 'PACKED', to: 'IN_PRECOOLING', timestamp: now(), operator: 'Carlos Rivas' },
        { from: 'IN_PRECOOLING', to: 'READY_FOR_COLD_STORAGE', timestamp: now(), operator: 'Sistema Automático', note: 'Temp y tiempo conformes' },
      ],
    };
    setPallets(prev => [newPallet, ...prev]);
    toast.success(`✅ Nuevo pallet CONFORME: ${id}`);
  }, []);

  const resetDemo = useCallback(() => {
    setPallets(initializePallets());
    setBatches([...initialBatches]);
    toast.info('Demo reiniciada');
  }, []);

  const getBlockedPallets = useCallback(() => pallets.filter(p => p.state === 'BLOCKED'), [pallets]);
  const getPalletsByState = useCallback((state: PalletState) => pallets.filter(p => p.state === state), [pallets]);
  const getBottlenecks = useCallback(() => {
    const states: PalletState[] = ['RECEIVED', 'PACKED', 'IN_PRECOOLING', 'BLOCKED', 'READY_FOR_COLD_STORAGE', 'IN_COLD_STORAGE', 'READY_FOR_EXPORT', 'EXPORTED'];
    return states.map(s => ({ state: s, count: pallets.filter(p => p.state === s).length, label: STATE_LABELS[s] })).filter(b => b.count > 0);
  }, [pallets]);

  const createPalletFromBatches = useCallback((batchIds: string[], boxType: BoxType, operator: string): EnhancedPallet => {
    const linked = batches.filter(b => batchIds.includes(b.id));
    const id = `PK-${Date.now().toString().slice(-6)}-NEW`;
    const weightPerBox = boxType === '7kg' ? 7 : boxType === '5kg' ? 5 : 4;
    const newPallet: EnhancedPallet = {
      id,
      batchIds,
      producerName: linked[0]?.producerName || 'Desconocido',
      farm: linked[0]?.farm || 'Desconocido',
      boxType,
      boxCount: 80,
      expectedWeight: 80 * weightPerBox,
      state: 'RECEIVED',
      stage: 'intake',
      status: 'in-progress',
      currentTemp: 65 + Math.random() * 10,
      roomTemp: 38.0,
      preCoolingStart: null,
      preCoolingElapsed: 0,
      minPreCoolingTime: MIN_PRECOOLING_TIME,
      requiredTemp: REQUIRED_TEMP,
      blockReason: null,
      packedBy: operator,
      packedAt: now(),
      packingLine: 'Línea 1',
      shipmentRef: null,
      events: [{ stage: 'intake', timestamp: now(), operator }],
      overrides: [],
      stateHistory: [{ from: 'RECEIVED', to: 'RECEIVED', timestamp: now(), operator, note: 'Pallet creado' }],
    };
    newPallet.currentTemp = parseFloat(newPallet.currentTemp.toFixed(1));
    setPallets(prev => [newPallet, ...prev]);
    toast.success(`Pallet ${id} creado desde ${batchIds.length} lote(s)`);
    return newPallet;
  }, [batches]);

  const registerIntake = useCallback((batch: Omit<IntakeBatch, 'id' | 'voucherNumber'>): IntakeBatch => {
    const num = batches.length + 1;
    const newBatch: IntakeBatch = {
      ...batch,
      id: `BT-${Date.now().toString().slice(-6)}-${String(num).padStart(3, '0')}`,
      voucherNumber: `VCH-${Date.now().toString().slice(-6)}-${String(num).padStart(3, '0')}`,
    };
    setBatches(prev => [newBatch, ...prev]);
    toast.success(`Lote ${newBatch.id} registrado`);
    return newBatch;
  }, [batches]);

  return (
    <PalletContext.Provider value={{
      pallets, batches,
      transitionPallet, overridePallet, evaluatePrecooling,
      simulateTempDrop, simulateTimePassing, simulateNewBlockedPallet, simulateCompliantPallet, resetDemo,
      getBlockedPallets, getPalletsByState, getBottlenecks,
      createPalletFromBatches, registerIntake,
    }}>
      {children}
    </PalletContext.Provider>
  );
}

export function usePallets() {
  const ctx = useContext(PalletContext);
  if (!ctx) throw new Error('usePallets must be used within PalletProvider');
  return ctx;
}
