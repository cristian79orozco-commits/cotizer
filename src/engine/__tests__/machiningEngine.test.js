import { describe, it, expect } from 'vitest';
import {
  calculateMachiningQuote,
  computeCentralizedIntelligence,
  formatCurrency,
  sanitizePhoneForWhatsApp,
} from '../machiningEngine';

const BASE_WORKSHOP = {
  currency: 'COP',
  taxRate: 19,
  marginPercent: 32,
  weeklyCapacityHours: 160,
  turningRate: 125000,
  milling3Rate: 145000,
  milling5Rate: 240000,
  edmRate: 185000,
  convLatheRate: 78000,
  convMillRate: 88000,
  drillingRate: 65000,
  grindingRate: 135000,
  shaperRate: 72000,
  weldingTigRate: 110000,
  weldingMigRate: 85000,
  weldingSmawRate: 75000,
  plasmaCutRate: 95000,
  heatTreatRate: 120000,
  geminiApiKey: '',
};

const BASE_INPUT = {
  shape: 'cylindrical',
  length: 100,
  width: 50,
  height: 20,
  diameter: 60,
  innerDiameter: 0,
  allowanceLengthMm: 6,
  allowanceRadialMm: 4,
  cutScrapPercent: 8,
  materialId: 'a36',
  overrideCostPerKg: '',
  clientSuppliedMaterial: false,
  toleranceId: 'std',
  finishId: 'ra16',
  quantity: 4,
  removalPercent: 25,
  complexity: 1.1,
  holesCount: 2,
  weldLengthCm: 0,
  weldPasses: 1,
  methods: ['turning'],
  processOverrides: {},
  extraCost: 0,
  shippingCost: 0,
  discountPercent: 0,
  customMarginPercent: '',
  taxExempt: false,
  manualDeliveryDays: '',
};

describe('calculateMachiningQuote', () => {
  it('calcula peso bruto, costo de material, margen e IVA 19% en COP', () => {
    const res = calculateMachiningQuote(BASE_INPUT, BASE_WORKSHOP);
    expect(res.rawWeightKgPerPart).toBeGreaterThan(2.5);
    expect(res.totalMaterialKg).toBeCloseTo(res.rawWeightKgPerPart * 4, 1);
    expect(res.activeTaxRate).toBe(19);
    expect(res.taxAmount).toBe(Math.round(res.subtotal * 0.19));
    expect(res.totalWithTax).toBe(res.subtotal + res.taxAmount);
    expect(res.operationsBreakdown).toHaveLength(1);
    expect(res.operationsBreakdown[0].name).toBe('Torno CNC');
  });

  it('respeta material suministrado por el cliente y exención de IVA', () => {
    const res = calculateMachiningQuote(
      { ...BASE_INPUT, clientSuppliedMaterial: true, taxExempt: true },
      BASE_WORKSHOP
    );
    expect(res.totalMaterialCost).toBe(0);
    expect(res.activeTaxRate).toBe(0);
    expect(res.taxAmount).toBe(0);
    expect(res.totalWithTax).toBe(res.subtotal);
  });

  it('aplica overrides manuales de setup y ciclo por operación', () => {
    const res = calculateMachiningQuote(
      {
        ...BASE_INPUT,
        methods: ['milling3'],
        processOverrides: { milling3: { setupMin: 90, cycleMin: 15 } },
      },
      BASE_WORKSHOP
    );
    expect(res.totalSetupMinutes).toBe(90);
    expect(res.cycleMinutesPerPart).toBe(15);
    expect(res.totalMachiningHours).toBeCloseTo((90 + 15 * 4) / 60, 2);
  });

  it('soporta material personalizado y genera alerta metalúrgica si se suelda SAE 4140', () => {
    const customRes = calculateMachiningQuote(
      {
        ...BASE_INPUT,
        shape: 'rectangular',
        materialId: 'custom',
        customMaterialName: 'Bronce Especial',
        customDensity: 8.8,
        customCostPerKg: 50000,
      },
      BASE_WORKSHOP
    );
    expect(customRes.material.name).toBe('Bronce Especial');
    expect(customRes.totalMaterialCost).toBeGreaterThan(0);

    const sae4140Input = { ...BASE_INPUT, materialId: 'sae4140', methods: ['weld_tig'] };
    const sae4140Calc = calculateMachiningQuote(sae4140Input, BASE_WORKSHOP);
    const intel = computeCentralizedIntelligence({
      clients: [],
      quotes: [],
      workshop: BASE_WORKSHOP,
      quoteDraft: sae4140Input,
      quoteCalc: sae4140Calc,
    });
    expect(intel.alerts.some((a) => a.level === 'warning' && a.title.includes('Metalúrgica'))).toBe(true);
  });
});

describe('utilidades de formato y teléfono Colombia', () => {
  it('formatea COP y limpia números WhatsApp', () => {
    expect(formatCurrency(1250000, 'COP')).toContain('COP');
    expect(sanitizePhoneForWhatsApp('+57 310-482-9103')).toBe('573104829103');
  });
});
