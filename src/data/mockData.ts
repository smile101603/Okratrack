export type PalletStage = 'intake' | 'packed' | 'pre-cooling' | 'cold-storage' | 'ready' | 'exported';
export type PalletStatus = 'blocked' | 'in-progress' | 'compliant' | 'overridden';
export type BoxType = '4kg' | '5kg' | '7kg';
export type UserRole = 'operator' | 'supervisor' | 'manager';

export interface Producer {
  id: string;
  name: string;
  farm: string;
  location: string;
  contact: string;
  phone: string;
  totalDeliveries: number;
  acceptedWeight: number;
  rejectedWeight: number;
  avgQuality: number;
  pendingPayment: number;
}

export interface IntakeBatch {
  id: string;
  producerId: string;
  producerName: string;
  farm: string;
  vehicle: string;
  dateReceived: string;
  grossWeight: number;
  tare: number;
  netWeight: number;
  qualityGrade: string;
  condition: string;
  receivedBy: string;
  voucherNumber: string;
}

export interface PalletEvent {
  stage: PalletStage;
  timestamp: string;
  note?: string;
  operator?: string;
}

export interface Override {
  timestamp: string;
  supervisor: string;
  reason: string;
}

export interface Pallet {
  id: string;
  batchIds: string[];
  producerName: string;
  farm: string;
  boxType: BoxType;
  boxCount: number;
  expectedWeight: number;
  stage: PalletStage;
  status: PalletStatus;
  currentTemp: number;
  roomTemp: number;
  preCoolingStart: string | null;
  preCoolingElapsed: number; // minutes
  minPreCoolingTime: number; // minutes
  requiredTemp: number;
  blockReason: string | null;
  packedBy: string;
  packedAt: string;
  packingLine: string;
  shipmentRef: string | null;
  events: PalletEvent[];
  overrides: Override[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  dailyUsage: number;
  minThreshold: number;
  lastUpdated: string;
}

export interface Worker {
  id: string;
  name: string;
  role: string;
  department: string;
  shift: string;
  hoursWorked: number;
  payRate: number;
  estimatedPay: number;
}

// --- PRODUCERS ---
export const producers: Producer[] = [
  { id: 'P001', name: 'Finca Santa Lucía', farm: 'Choluteca North Plot', location: 'Choluteca, Honduras', contact: 'Carlos Mendoza', phone: '+504 9812-3456', totalDeliveries: 84, acceptedWeight: 42300, rejectedWeight: 1200, avgQuality: 8.7, pendingPayment: 3240 },
  { id: 'P002', name: 'AgroVerde Honduras', farm: 'El Paraíso East Field', location: 'El Paraíso, Honduras', contact: 'María Elena Reyes', phone: '+504 9734-5678', totalDeliveries: 62, acceptedWeight: 31800, rejectedWeight: 890, avgQuality: 9.1, pendingPayment: 2680 },
  { id: 'P003', name: 'Valle Fresh Produce', farm: 'Comayagua Valley Plot', location: 'Comayagua, Honduras', contact: 'Roberto Valle', phone: '+504 9656-7890', totalDeliveries: 95, acceptedWeight: 48200, rejectedWeight: 1560, avgQuality: 8.4, pendingPayment: 2890 },
  { id: 'P004', name: 'Cooperativa San José', farm: 'Nacaome River Farm', location: 'Valle, Honduras', contact: 'Ana Lucía Flores', phone: '+504 9578-1234', totalDeliveries: 47, acceptedWeight: 23100, rejectedWeight: 670, avgQuality: 8.9, pendingPayment: 1820 },
  { id: 'P005', name: 'Exportadora del Sur', farm: 'San Lorenzo Coastal', location: 'Valle, Honduras', contact: 'Jorge Hernández', phone: '+504 9490-5678', totalDeliveries: 71, acceptedWeight: 35700, rejectedWeight: 1030, avgQuality: 8.6, pendingPayment: 1850 },
  { id: 'P006', name: 'Orgánica Lempira', farm: 'La Esperanza Highland', location: 'Lempira, Honduras', contact: 'Patricia Gómez', phone: '+504 9312-9012', totalDeliveries: 38, acceptedWeight: 18900, rejectedWeight: 420, avgQuality: 9.3, pendingPayment: 0 },
];

// --- INTAKE BATCHES ---
export const intakeBatches: IntakeBatch[] = [
  { id: 'BT-260329-001', producerId: 'P001', producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot', vehicle: 'HN-CH-4521', dateReceived: '2026-03-29 06:15', grossWeight: 2840, tare: 320, netWeight: 2520, qualityGrade: 'A', condition: 'Fresh, minimal bruising', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-001' },
  { id: 'BT-260329-002', producerId: 'P002', producerName: 'AgroVerde Honduras', farm: 'El Paraíso East Field', vehicle: 'HN-EP-7832', dateReceived: '2026-03-29 06:45', grossWeight: 3120, tare: 340, netWeight: 2780, qualityGrade: 'A+', condition: 'Excellent condition', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-002' },
  { id: 'BT-260329-003', producerId: 'P003', producerName: 'Valle Fresh Produce', farm: 'Comayagua Valley Plot', vehicle: 'HN-CM-1156', dateReceived: '2026-03-29 07:20', grossWeight: 2560, tare: 300, netWeight: 2260, qualityGrade: 'B+', condition: 'Light moisture, acceptable', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-003' },
  { id: 'BT-260329-004', producerId: 'P001', producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot', vehicle: 'HN-CH-4521', dateReceived: '2026-03-29 07:50', grossWeight: 1980, tare: 280, netWeight: 1700, qualityGrade: 'A', condition: 'Good condition', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-004' },
  { id: 'BT-260329-005', producerId: 'P004', producerName: 'Cooperativa San José', farm: 'Nacaome River Farm', vehicle: 'HN-VL-9943', dateReceived: '2026-03-29 08:10', grossWeight: 2200, tare: 310, netWeight: 1890, qualityGrade: 'A', condition: 'Fresh harvest, firm', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-005' },
  { id: 'BT-260329-006', producerId: 'P005', producerName: 'Exportadora del Sur', farm: 'San Lorenzo Coastal', vehicle: 'HN-VL-3367', dateReceived: '2026-03-29 08:40', grossWeight: 2680, tare: 330, netWeight: 2350, qualityGrade: 'A', condition: 'Good, uniform size', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-006' },
  { id: 'BT-260329-007', producerId: 'P002', producerName: 'AgroVerde Honduras', farm: 'El Paraíso East Field', vehicle: 'HN-EP-7832', dateReceived: '2026-03-29 09:05', grossWeight: 1760, tare: 260, netWeight: 1500, qualityGrade: 'B+', condition: 'Slight wilting on edges', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-007' },
  { id: 'BT-260329-008', producerId: 'P006', producerName: 'Orgánica Lempira', farm: 'La Esperanza Highland', vehicle: 'HN-LP-2201', dateReceived: '2026-03-29 09:30', grossWeight: 1540, tare: 240, netWeight: 1300, qualityGrade: 'A+', condition: 'Organic certified, excellent', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-008' },
  { id: 'BT-260329-009', producerId: 'P003', producerName: 'Valle Fresh Produce', farm: 'Comayagua Valley Plot', vehicle: 'HN-CM-1156', dateReceived: '2026-03-29 10:00', grossWeight: 2340, tare: 310, netWeight: 2030, qualityGrade: 'A', condition: 'Fresh, good caliber', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-009' },
  { id: 'BT-260329-010', producerId: 'P004', producerName: 'Cooperativa San José', farm: 'Nacaome River Farm', vehicle: 'HN-VL-9943', dateReceived: '2026-03-29 10:25', grossWeight: 1880, tare: 270, netWeight: 1610, qualityGrade: 'B', condition: 'Acceptable, minor blemishes', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-010' },
  { id: 'BT-260329-011', producerId: 'P005', producerName: 'Exportadora del Sur', farm: 'San Lorenzo Coastal', vehicle: 'HN-VL-3367', dateReceived: '2026-03-29 11:00', grossWeight: 2100, tare: 290, netWeight: 1810, qualityGrade: 'A', condition: 'Firm, export-ready quality', receivedBy: 'Luis Aguilar', voucherNumber: 'VCH-260329-011' },
  { id: 'BT-260329-012', producerId: 'P001', producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot', vehicle: 'HN-CH-4521', dateReceived: '2026-03-29 11:30', grossWeight: 1620, tare: 250, netWeight: 1370, qualityGrade: 'A', condition: 'Good quality, uniform', receivedBy: 'Sandra Mejía', voucherNumber: 'VCH-260329-012' },
];

// --- PALLETS ---
export const pallets: Pallet[] = [
  // 3 BLOCKED
  {
    id: 'PK-260329-001', batchIds: ['BT-260329-001'], producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'pre-cooling', status: 'blocked',
    currentTemp: 46.1, roomTemp: 38.2, preCoolingStart: '2026-03-29 09:45', preCoolingElapsed: 52, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: 'Product temperature above release threshold (46.1°F > 42°F) and minimum dwell time not met (52 min < 90 min)',
    packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 09:30', packingLine: 'Línea 1', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 06:15', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 09:30', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 09:45', operator: 'Carlos Rivas', note: 'Entered pre-cooling chamber 2' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-002', batchIds: ['BT-260329-003'], producerName: 'Valle Fresh Produce', farm: 'Comayagua Valley Plot',
    boxType: '5kg', boxCount: 80, expectedWeight: 400, stage: 'pre-cooling', status: 'blocked',
    currentTemp: 48.3, roomTemp: 38.5, preCoolingStart: '2026-03-29 10:10', preCoolingElapsed: 37, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: 'Product temperature above release threshold (48.3°F > 42°F) and minimum dwell time not met (37 min < 90 min)',
    packedBy: 'Equipo Línea 2', packedAt: '2026-03-29 09:55', packingLine: 'Línea 2', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 07:20', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-29 09:55', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 10:10', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-003', batchIds: ['BT-260329-005'], producerName: 'Cooperativa San José', farm: 'Nacaome River Farm',
    boxType: '4kg', boxCount: 80, expectedWeight: 320, stage: 'pre-cooling', status: 'blocked',
    currentTemp: 44.7, roomTemp: 38.0, preCoolingStart: '2026-03-29 10:30', preCoolingElapsed: 67, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: 'Product temperature above release threshold (44.7°F > 42°F) and minimum dwell time not met (67 min < 90 min)',
    packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 10:15', packingLine: 'Línea 1', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 08:10', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 10:15', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 10:30', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  // 2 more IN PRE-COOLING (compliant progress)
  {
    id: 'PK-260329-004', batchIds: ['BT-260329-002'], producerName: 'AgroVerde Honduras', farm: 'El Paraíso East Field',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'pre-cooling', status: 'in-progress',
    currentTemp: 42.8, roomTemp: 37.9, preCoolingStart: '2026-03-29 08:30', preCoolingElapsed: 82, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-29 08:15', packingLine: 'Línea 2', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 06:45', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 08:15', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 08:30', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-005', batchIds: ['BT-260329-004'], producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot',
    boxType: '5kg', boxCount: 80, expectedWeight: 400, stage: 'pre-cooling', status: 'in-progress',
    currentTemp: 43.1, roomTemp: 38.1, preCoolingStart: '2026-03-29 09:00', preCoolingElapsed: 75, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 08:45', packingLine: 'Línea 1', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 07:50', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-29 08:45', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 09:00', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  // 4 READY / COMPLIANT
  {
    id: 'PK-260329-006', batchIds: ['BT-260329-006'], producerName: 'Exportadora del Sur', farm: 'San Lorenzo Coastal',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'cold-storage', status: 'compliant',
    currentTemp: 41.2, roomTemp: 40.8, preCoolingStart: '2026-03-29 06:00', preCoolingElapsed: 120, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-29 05:45', packingLine: 'Línea 2', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-28 16:00', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 05:45', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 06:00', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-29 08:00', operator: 'Carlos Rivas', note: 'Temp compliant, moved to main chamber' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-007', batchIds: ['BT-260329-007'], producerName: 'AgroVerde Honduras', farm: 'El Paraíso East Field',
    boxType: '5kg', boxCount: 80, expectedWeight: 400, stage: 'ready', status: 'compliant',
    currentTemp: 40.5, roomTemp: 40.8, preCoolingStart: '2026-03-29 05:30', preCoolingElapsed: 150, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 05:15', packingLine: 'Línea 1', shipmentRef: 'EXP-260330-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-28 15:00', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-29 05:15', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 05:30', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-29 08:00', operator: 'Carlos Rivas' },
      { stage: 'ready', timestamp: '2026-03-29 10:00', operator: 'Carlos Rivas', note: 'Cleared for export' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-008', batchIds: ['BT-260329-008'], producerName: 'Orgánica Lempira', farm: 'La Esperanza Highland',
    boxType: '4kg', boxCount: 80, expectedWeight: 320, stage: 'ready', status: 'compliant',
    currentTemp: 41.0, roomTemp: 40.8, preCoolingStart: '2026-03-29 05:00', preCoolingElapsed: 180, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-29 04:45', packingLine: 'Línea 2', shipmentRef: 'EXP-260330-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-28 14:00', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 04:45', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 05:00', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-29 08:00', operator: 'Carlos Rivas' },
      { stage: 'ready', timestamp: '2026-03-29 10:15', operator: 'Carlos Rivas', note: 'Organic lot, priority export' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-009', batchIds: ['BT-260329-009'], producerName: 'Valle Fresh Produce', farm: 'Comayagua Valley Plot',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'ready', status: 'compliant',
    currentTemp: 41.4, roomTemp: 40.8, preCoolingStart: '2026-03-29 04:30', preCoolingElapsed: 210, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 04:15', packingLine: 'Línea 1', shipmentRef: 'EXP-260330-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-28 13:00', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-29 04:15', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 04:30', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-29 07:00', operator: 'Carlos Rivas' },
      { stage: 'ready', timestamp: '2026-03-29 10:30', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  // 3 EXPORTED
  {
    id: 'PK-260328-010', batchIds: ['BT-260329-010'], producerName: 'Cooperativa San José', farm: 'Nacaome River Farm',
    boxType: '5kg', boxCount: 80, expectedWeight: 400, stage: 'exported', status: 'compliant',
    currentTemp: 40.2, roomTemp: 40.5, preCoolingStart: '2026-03-28 06:00', preCoolingElapsed: 130, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-28 05:45', packingLine: 'Línea 2', shipmentRef: 'EXP-260329-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-27 16:00', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-28 05:45', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-28 06:00', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-28 08:10', operator: 'Carlos Rivas' },
      { stage: 'ready', timestamp: '2026-03-28 14:00', operator: 'Carlos Rivas' },
      { stage: 'exported', timestamp: '2026-03-28 18:00', operator: 'Sandra Mejía', note: 'Flight CM-4421 to Miami' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260328-011', batchIds: ['BT-260329-011'], producerName: 'Exportadora del Sur', farm: 'San Lorenzo Coastal',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'exported', status: 'overridden',
    currentTemp: 40.8, roomTemp: 40.5, preCoolingStart: '2026-03-28 05:00', preCoolingElapsed: 85, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-28 04:45', packingLine: 'Línea 1', shipmentRef: 'EXP-260329-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-27 15:00', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-28 04:45', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-28 05:00', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-28 06:25', operator: 'Carlos Rivas', note: 'Override applied' },
      { stage: 'ready', timestamp: '2026-03-28 14:00', operator: 'Carlos Rivas' },
      { stage: 'exported', timestamp: '2026-03-28 18:00', operator: 'Sandra Mejía', note: 'Flight CM-4421 to Miami' },
    ],
    overrides: [{ timestamp: '2026-03-28 06:25', supervisor: 'Ing. Roberto Paz', reason: 'Temp at 42.1°F, within acceptable margin. Flight departure imminent.' }],
  },
  {
    id: 'PK-260328-012', batchIds: ['BT-260329-012'], producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot',
    boxType: '4kg', boxCount: 80, expectedWeight: 320, stage: 'exported', status: 'compliant',
    currentTemp: 40.0, roomTemp: 40.5, preCoolingStart: '2026-03-28 05:30', preCoolingElapsed: 150, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-28 05:15', packingLine: 'Línea 2', shipmentRef: 'EXP-260329-MIA',
    events: [
      { stage: 'intake', timestamp: '2026-03-27 14:00', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-28 05:15', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-28 05:30', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-28 08:00', operator: 'Carlos Rivas' },
      { stage: 'ready', timestamp: '2026-03-28 14:00', operator: 'Carlos Rivas' },
      { stage: 'exported', timestamp: '2026-03-28 18:00', operator: 'Sandra Mejía', note: 'Flight CM-4421 to Miami' },
    ],
    overrides: [],
  },
  // Extra pallets in pre-cooling
  {
    id: 'PK-260329-013', batchIds: ['BT-260329-001', 'BT-260329-004'], producerName: 'Finca Santa Lucía', farm: 'Choluteca North Plot',
    boxType: '7kg', boxCount: 80, expectedWeight: 560, stage: 'pre-cooling', status: 'in-progress',
    currentTemp: 43.5, roomTemp: 38.0, preCoolingStart: '2026-03-29 09:15', preCoolingElapsed: 60, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 09:00', packingLine: 'Línea 1', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 06:15', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 09:00', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 09:15', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-014', batchIds: ['BT-260329-006'], producerName: 'Exportadora del Sur', farm: 'San Lorenzo Coastal',
    boxType: '5kg', boxCount: 80, expectedWeight: 400, stage: 'pre-cooling', status: 'in-progress',
    currentTemp: 44.0, roomTemp: 38.3, preCoolingStart: '2026-03-29 09:40', preCoolingElapsed: 55, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 2', packedAt: '2026-03-29 09:25', packingLine: 'Línea 2', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 08:40', operator: 'Sandra Mejía' },
      { stage: 'packed', timestamp: '2026-03-29 09:25', operator: 'Equipo Línea 2' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 09:40', operator: 'Carlos Rivas' },
    ],
    overrides: [],
  },
  {
    id: 'PK-260329-015', batchIds: ['BT-260329-002'], producerName: 'AgroVerde Honduras', farm: 'El Paraíso East Field',
    boxType: '4kg', boxCount: 80, expectedWeight: 320, stage: 'cold-storage', status: 'compliant',
    currentTemp: 41.5, roomTemp: 40.8, preCoolingStart: '2026-03-29 06:30', preCoolingElapsed: 135, minPreCoolingTime: 90, requiredTemp: 42,
    blockReason: null, packedBy: 'Equipo Línea 1', packedAt: '2026-03-29 06:15', packingLine: 'Línea 1', shipmentRef: null,
    events: [
      { stage: 'intake', timestamp: '2026-03-29 06:45', operator: 'Luis Aguilar' },
      { stage: 'packed', timestamp: '2026-03-29 06:15', operator: 'Equipo Línea 1' },
      { stage: 'pre-cooling', timestamp: '2026-03-29 06:30', operator: 'Carlos Rivas' },
      { stage: 'cold-storage', timestamp: '2026-03-29 08:45', operator: 'Carlos Rivas', note: 'Temp compliant' },
    ],
    overrides: [],
  },
];

// --- INVENTORY ---
export const inventoryItems: InventoryItem[] = [
  { id: 'INV-001', name: 'Cajas 4kg', category: 'Empaque', currentStock: 1200, unit: 'unidades', dailyUsage: 240, minThreshold: 500, lastUpdated: '2026-03-29' },
  { id: 'INV-002', name: 'Cajas 5kg', category: 'Empaque', currentStock: 890, unit: 'unidades', dailyUsage: 320, minThreshold: 500, lastUpdated: '2026-03-29' },
  { id: 'INV-003', name: 'Cajas 7kg', category: 'Empaque', currentStock: 340, unit: 'unidades', dailyUsage: 400, minThreshold: 500, lastUpdated: '2026-03-29' },
  { id: 'INV-004', name: 'Etiquetas de exportación', category: 'Etiquetado', currentStock: 5600, unit: 'unidades', dailyUsage: 960, minThreshold: 2000, lastUpdated: '2026-03-29' },
  { id: 'INV-005', name: 'Tags de pallet', category: 'Etiquetado', currentStock: 200, unit: 'unidades', dailyUsage: 15, minThreshold: 50, lastUpdated: '2026-03-29' },
  { id: 'INV-006', name: 'Cinta de empaque', category: 'Materiales', currentStock: 45, unit: 'rollos', dailyUsage: 12, minThreshold: 20, lastUpdated: '2026-03-29' },
  { id: 'INV-007', name: 'Film stretch', category: 'Materiales', currentStock: 18, unit: 'rollos', dailyUsage: 6, minThreshold: 10, lastUpdated: '2026-03-29' },
  { id: 'INV-008', name: 'Guantes de látex', category: 'EPP', currentStock: 150, unit: 'pares', dailyUsage: 30, minThreshold: 50, lastUpdated: '2026-03-29' },
];

// --- WORKERS ---
export const workers: Worker[] = [
  { id: 'W001', name: 'Luis Aguilar', role: 'Operador de Recepción', department: 'Recepción', shift: 'Diurno', hoursWorked: 8, payRate: 15, estimatedPay: 120 },
  { id: 'W002', name: 'Sandra Mejía', role: 'Operadora de Recepción', department: 'Recepción', shift: 'Diurno', hoursWorked: 8, payRate: 15, estimatedPay: 120 },
  { id: 'W003', name: 'Carlos Rivas', role: 'Supervisor Cámara Fría', department: 'Cadena de Frío', shift: 'Diurno', hoursWorked: 10, payRate: 22, estimatedPay: 220 },
  { id: 'W004', name: 'María López', role: 'Empacadora', department: 'Empaque', shift: 'Diurno', hoursWorked: 8, payRate: 12, estimatedPay: 96 },
  { id: 'W005', name: 'José Hernández', role: 'Empacador', department: 'Empaque', shift: 'Diurno', hoursWorked: 8, payRate: 12, estimatedPay: 96 },
  { id: 'W006', name: 'Ana Castillo', role: 'Empacadora', department: 'Empaque', shift: 'Diurno', hoursWorked: 7.5, payRate: 12, estimatedPay: 90 },
  { id: 'W007', name: 'Pedro Martínez', role: 'Armador de Pallets', department: 'Empaque', shift: 'Diurno', hoursWorked: 8, payRate: 14, estimatedPay: 112 },
  { id: 'W008', name: 'Rosa Pineda', role: 'Empacadora', department: 'Empaque', shift: 'Diurno', hoursWorked: 8, payRate: 12, estimatedPay: 96 },
  { id: 'W009', name: 'Miguel Ángel Torres', role: 'Operador de Montacarga', department: 'Logística', shift: 'Diurno', hoursWorked: 9, payRate: 16, estimatedPay: 144 },
  { id: 'W010', name: 'Fernando Reyes', role: 'Supervisor de Empaque', department: 'Empaque', shift: 'Diurno', hoursWorked: 10, payRate: 20, estimatedPay: 200 },
  { id: 'W011', name: 'Daniela Ochoa', role: 'Control de Calidad', department: 'Calidad', shift: 'Diurno', hoursWorked: 8, payRate: 18, estimatedPay: 144 },
  { id: 'W012', name: 'Héctor Salgado', role: 'Auxiliar General', department: 'Operaciones', shift: 'Nocturno', hoursWorked: 8, payRate: 13, estimatedPay: 104 },
];

// --- HELPER ---
export const getStageLabel = (stage: PalletStage): string => {
  const labels: Record<PalletStage, string> = {
    'intake': 'Recepción',
    'packed': 'Empacado',
    'pre-cooling': 'Pre-enfriamiento',
    'cold-storage': 'Cámara Fría',
    'ready': 'Listo para Exportar',
    'exported': 'Exportado',
  };
  return labels[stage];
};

export const getStatusLabel = (status: PalletStatus): string => {
  const labels: Record<PalletStatus, string> = {
    'blocked': 'Bloqueado',
    'in-progress': 'En Proceso',
    'compliant': 'Conforme',
    'overridden': 'Anulado por Supervisor',
  };
  return labels[status];
};
