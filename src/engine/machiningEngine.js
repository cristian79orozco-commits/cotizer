// Motor puro de cálculo metalmecánico (Colombia NTC / ASTM / AISI-SAE) e Inteligencia Centralizada

export const MATERIALS_CATALOG = [
  // Aceros al Carbono y Estructurales
  {
    id: 'a36',
    category: 'Aceros al Carbono y Estructurales',
    standard: 'ASTM A36 / NTC 1920',
    name: 'Acero Estructural ASTM A36 (HR)',
    density: 7.85,
    machinability: 0.78,
    costPerKg: 6800,
    weldable: true,
    note: 'Uso general en pletinas, bases, bridas estructurales y pailería soldada.',
  },
  {
    id: 'sae1020',
    category: 'Aceros al Carbono y Estructurales',
    standard: 'AISI/SAE 1020 CR',
    name: 'Acero SAE 1020 Calibrado (Cold Rolled)',
    density: 7.85,
    machinability: 0.74,
    costPerKg: 8400,
    weldable: true,
    note: 'Buen acabado superficial en barra calibrada; apto para cementación y soldadura.',
  },
  {
    id: 'sae1045',
    category: 'Aceros al Carbono y Estructurales',
    standard: 'AISI/SAE 1045',
    name: 'Acero SAE 1045 (Medio Carbono)',
    density: 7.85,
    machinability: 0.68,
    costPerKg: 9200,
    weldable: false,
    note: 'Estándar colombiano para ejes, piñones, pernos y piezas de esfuerzo medio.',
  },
  // Aceros Aleados y para Herramienta
  {
    id: 'sae4140',
    category: 'Aceros Aleados y Herramienta',
    standard: 'AISI/SAE 4140 Bonificado',
    name: 'Acero SAE 4140 Bonificado (Cr-Mo)',
    density: 7.85,
    machinability: 0.55,
    costPerKg: 14500,
    weldable: false,
    note: 'Alta tenacidad para flechas, ejes hidráulicos y tornillería de alta resistencia.',
  },
  {
    id: 'sae4340',
    category: 'Aceros Aleados y Herramienta',
    standard: 'AISI/SAE 4340',
    name: 'Acero SAE 4340 (Ni-Cr-Mo)',
    density: 7.85,
    machinability: 0.48,
    costPerKg: 18900,
    weldable: false,
    note: 'Máxima resistencia a impacto y fatiga; minería, petróleo y transmisión pesada.',
  },
  {
    id: 'sae8620',
    category: 'Aceros Aleados y Herramienta',
    standard: 'AISI/SAE 8620',
    name: 'Acero SAE 8620 (Cementación)',
    density: 7.85,
    machinability: 0.62,
    costPerKg: 16200,
    weldable: false,
    note: 'Ideal para engranajes, coronas, pasadores y levas con núcleo tenaz.',
  },
  {
    id: 'd2',
    category: 'Aceros Aleados y Herramienta',
    standard: 'AISI D2 / DIN 1.2379',
    name: 'Acero Herramienta AISI D2',
    density: 7.7,
    machinability: 0.32,
    costPerKg: 42000,
    weldable: false,
    note: 'Troqueles de corte, punzones y cuchillas industriales de alto desgaste.',
  },
  {
    id: 'h13',
    category: 'Aceros Aleados y Herramienta',
    standard: 'AISI H13 / DIN 1.2344',
    name: 'Acero Trabajo en Caliente AISI H13',
    density: 7.8,
    machinability: 0.36,
    costPerKg: 46500,
    weldable: false,
    note: 'Moldes de inyección de aluminio/plástico y dados de extrusión.',
  },
  // Aceros Inoxidables
  {
    id: 'ss304',
    category: 'Aceros Inoxidables',
    standard: 'AISI 304 / ASTM A276',
    name: 'Acero Inoxidable AISI 304',
    density: 8.0,
    machinability: 0.45,
    costPerKg: 24500,
    weldable: true,
    note: 'Endurece por deformación; usar refrigerante abundante y avance constante.',
  },
  {
    id: 'ss316l',
    category: 'Aceros Inoxidables',
    standard: 'AISI 316L / Grado Sanitario',
    name: 'Acero Inoxidable AISI 316L',
    density: 8.0,
    machinability: 0.4,
    costPerKg: 31000,
    weldable: true,
    note: 'Industria alimentaria, farmacéutica y ambientes marinos/químicos.',
  },
  {
    id: 'ss420',
    category: 'Aceros Inoxidables',
    standard: 'AISI 420 / Martensítico',
    name: 'Acero Inoxidable AISI 420',
    density: 7.75,
    machinability: 0.5,
    costPerKg: 27800,
    weldable: false,
    note: 'Inoxidable templable para ejes de bombas, válvulas y cuchillas.',
  },
  // No Ferrosos
  {
    id: 'al6061',
    category: 'No Ferrosos (Aluminio, Bronce, Latón)',
    standard: 'AA 6061-T6 / ASTM B221',
    name: 'Aluminio 6061-T6',
    density: 2.7,
    machinability: 1.0,
    costPerKg: 26500,
    weldable: true,
    note: 'Excelente maquinabilidad y anodizado; carcasas, moldes y automatización.',
  },
  {
    id: 'al7075',
    category: 'No Ferrosos (Aluminio, Bronce, Latón)',
    standard: 'AA 7075-T6',
    name: 'Aluminio 7075-T6 Alta Resistencia',
    density: 2.81,
    machinability: 0.9,
    costPerKg: 38000,
    weldable: false,
    note: 'Alta resistencia mecánica para placas portamoldes y piezas de carga.',
  },
  {
    id: 'bronce_sae64',
    category: 'No Ferrosos (Aluminio, Bronce, Latón)',
    standard: 'SAE 64 / C93200 (SAE 660)',
    name: 'Bronce Fosforado SAE 64 / 660',
    density: 8.8,
    machinability: 0.85,
    costPerKg: 58000,
    weldable: false,
    note: 'Estándar nacional para bujes, cojinetes y piezas antifricción.',
  },
  {
    id: 'bronce_al',
    category: 'No Ferrosos (Aluminio, Bronce, Latón)',
    standard: 'C95400 / Bronce Aluminio',
    name: 'Bronce al Aluminio C95400',
    density: 7.45,
    machinability: 0.65,
    costPerKg: 64000,
    weldable: true,
    note: 'Alta carga y resistencia a corrosión marina; tuercas de husillo y coronas.',
  },
  {
    id: 'laton_c360',
    category: 'No Ferrosos (Aluminio, Bronce, Latón)',
    standard: 'ASTM B16 / C36000',
    name: 'Latón Maquinable C36000',
    density: 8.5,
    machinability: 1.15,
    costPerKg: 46000,
    weldable: false,
    note: 'Racores, válvulas neumáticas, boquillas y conectores de alta velocidad.',
  },
  // Polímeros de Ingeniería
  {
    id: 'uhmw',
    category: 'Polímeros de Ingeniería',
    standard: 'UHMW-PE 1000',
    name: 'Polietileno UHMW-PE',
    density: 0.93,
    machinability: 1.4,
    costPerKg: 34000,
    weldable: false,
    note: 'Guías de cadena, estrellas transportadoras y bajo coeficiente de fricción.',
  },
  {
    id: 'nylon6',
    category: 'Polímeros de Ingeniería',
    standard: 'PA6 / Ertalon',
    name: 'Nylon 6 / Poliamida Industrial',
    density: 1.14,
    machinability: 1.25,
    costPerKg: 36500,
    weldable: false,
    note: 'Piñones silenciosos, rodillos y poleas industriales.',
  },
  {
    id: 'delrin',
    category: 'Polímeros de Ingeniería',
    standard: 'POM-C / Acetal Delrin',
    name: 'Acetal / Delrin (POM)',
    density: 1.41,
    machinability: 1.35,
    costPerKg: 44000,
    weldable: false,
    note: 'Estabilidad dimensional superior para piezas de precisión sin humedad.',
  },
  {
    id: 'ptfe',
    category: 'Polímeros de Ingeniería',
    standard: 'PTFE Virgen (Teflón)',
    name: 'Teflón PTFE Virgen',
    density: 2.2,
    machinability: 1.2,
    costPerKg: 89000,
    weldable: false,
    note: 'Sellos químicos, asientos de válvula y alta temperatura hasta 260 °C.',
  },
  // Personalizado
  {
    id: 'custom',
    category: 'Personalizado / Especial',
    standard: 'Especificación Libre',
    name: 'Material Personalizado (Definir datos)',
    density: 7.85,
    machinability: 0.7,
    costPerKg: 15000,
    weldable: true,
    note: 'Permite ingresar densidad, norma, maquinabilidad y costo/kg manualmente.',
  },
];

export const MACHINING_METHODS = [
  // GRUPO 1: CNC
  {
    id: 'turning',
    group: 'cnc',
    groupLabel: 'Mecanizado CNC',
    name: 'Torno CNC',
    baseMinutes: 14,
    setupMinutes: 40,
    rateKey: 'turningRate',
    description: 'Cilindrado, refrentado, ranurado y roscado programado de precisión.',
  },
  {
    id: 'milling3',
    group: 'cnc',
    groupLabel: 'Mecanizado CNC',
    name: 'Centro Mecanizado 3 Ejes',
    baseMinutes: 22,
    setupMinutes: 50,
    rateKey: 'milling3Rate',
    description: 'Cajeado, contorneado 2.5D/3D, planeado y matrices.',
  },
  {
    id: 'milling5',
    group: 'cnc',
    groupLabel: 'Mecanizado CNC',
    name: 'Centro Mecanizado 5 Ejes',
    baseMinutes: 34,
    setupMinutes: 80,
    rateKey: 'milling5Rate',
    description: 'Piezas complejas multi-cara en una sola sujeción.',
  },
  {
    id: 'edm',
    group: 'cnc',
    groupLabel: 'Mecanizado CNC',
    name: 'Electroerosión EDM Hilo',
    baseMinutes: 42,
    setupMinutes: 60,
    rateKey: 'edmRate',
    description: 'Cortes internos sin radio, punzones y aceros templados D2/H13.',
  },

  // GRUPO 2: CONVENCIONAL
  {
    id: 'conv_lathe',
    group: 'conventional',
    groupLabel: 'Mecanizado Convencional',
    name: 'Torno Paralelo Convencional',
    baseMinutes: 24,
    setupMinutes: 20,
    rateKey: 'convLatheRate',
    description: 'Ideal para lotes cortos (1-5 pzas), reparaciones, ejes y bujes.',
  },
  {
    id: 'conv_mill',
    group: 'conventional',
    groupLabel: 'Mecanizado Convencional',
    name: 'Fresadora Universal Convencional',
    baseMinutes: 30,
    setupMinutes: 25,
    rateKey: 'convMillRate',
    description: 'Planeado, chaveteros, ranuras rectas y escuadrado manual.',
  },
  {
    id: 'drilling',
    group: 'conventional',
    groupLabel: 'Mecanizado Convencional',
    name: 'Taladro Radial / Machuelado',
    baseMinutes: 10,
    setupMinutes: 15,
    rateKey: 'drillingRate',
    description: 'Barrenos pasantes/ciegos, avellanado y roscado manual o rígido.',
  },
  {
    id: 'grinding',
    group: 'conventional',
    groupLabel: 'Mecanizado Convencional',
    name: 'Rectificadora Plana / Cilíndrica',
    baseMinutes: 22,
    setupMinutes: 35,
    rateKey: 'grindingRate',
    description: 'Acabado fino Ra ≤ 0.4 µm y ajustes IT5 post-temple.',
  },
  {
    id: 'shaper',
    group: 'conventional',
    groupLabel: 'Mecanizado Convencional',
    name: 'Mortajadora / Cepillo Cuñeros',
    baseMinutes: 18,
    setupMinutes: 25,
    rateKey: 'shaperRate',
    description: 'Cuñeros internos, estrías y ranuras ciegas en poleas o bridas.',
  },

  // GRUPO 3: SOLDADURAS & PAILERÍA / TÉRMICOS
  {
    id: 'weld_tig',
    group: 'welding',
    groupLabel: 'Soldadura y Térmicos',
    name: 'Soldadura TIG (GTAW)',
    baseMinutes: 20,
    setupMinutes: 25,
    rateKey: 'weldingTigRate',
    isWelding: true,
    description: 'Alta limpieza en Inox 304/316L, Aluminio y tubería sanitaria.',
  },
  {
    id: 'weld_mig',
    group: 'welding',
    groupLabel: 'Soldadura y Térmicos',
    name: 'Soldadura MIG / MAG (GMAW)',
    baseMinutes: 14,
    setupMinutes: 20,
    rateKey: 'weldingMigRate',
    isWelding: true,
    description: 'Alta tasa de deposición en aceros estructurales A36 y 1020.',
  },
  {
    id: 'weld_smaw',
    group: 'welding',
    groupLabel: 'Soldadura y Térmicos',
    name: 'Soldadura Electrodo (SMAW)',
    baseMinutes: 16,
    setupMinutes: 15,
    rateKey: 'weldingSmawRate',
    isWelding: true,
    description: 'E7018 / E6013 para pailería pesada, rellenos y refuerzos.',
  },
  {
    id: 'plasma_cut',
    group: 'welding',
    groupLabel: 'Soldadura y Térmicos',
    name: 'Corte Plasma / Oxicorte CNC',
    baseMinutes: 10,
    setupMinutes: 20,
    rateKey: 'plasmaCutRate',
    description: 'Pre-corte de lámina y platina gruesa antes de mecanizado.',
  },
  {
    id: 'heat_treat',
    group: 'welding',
    groupLabel: 'Soldadura y Térmicos',
    name: 'Tratamiento Térmico / Alivio',
    baseMinutes: 15,
    setupMinutes: 45,
    rateKey: 'heatTreatRate',
    description: 'Temple, revenido, cementación o alivio de tensiones post-soldadura.',
  },
];

export const TOLERANCE_LEVELS = [
  { id: 'std', label: 'Estándar (±0.10 mm)', timeFactor: 1.0, badge: 'ISO 2768-m' },
  { id: 'prec', label: 'Precisión (±0.02 mm)', timeFactor: 1.32, badge: 'ISO 2768-f' },
  { id: 'ultra', label: 'Ultra Precisión (±0.005 mm)', timeFactor: 1.75, badge: 'IT5 / Rectif.' },
];

export const SURFACE_FINISHES = [
  { id: 'ra32', label: 'Ra 3.2 µm (Desbaste fino / Estándar)', factor: 1.0 },
  { id: 'ra16', label: 'Ra 1.6 µm (Acabado mecanizado)', factor: 1.08 },
  { id: 'ra08', label: 'Ra 0.8 µm (Sellos / O-Rings)', factor: 1.2 },
  { id: 'ra04', label: 'Ra 0.4 µm (Espejo / Rectificado)', factor: 1.38 },
];

export function formatCurrency(amount, currency = 'COP') {
  const num = Math.round(Number(amount) || 0);
  if (currency === 'USD') return `US$${num.toLocaleString('en-US')} USD`;
  if (currency === 'EUR') return `€${num.toLocaleString('es-ES')} EUR`;
  return `$${num.toLocaleString('es-CO')} COP`;
}

export function sanitizePhoneForWhatsApp(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

/**
 * Calcula pesos, tiempos de setup/ciclo, costos de materiales/maquinado, margen, descuentos e IVA.
 */
export function calculateMachiningQuote(input, workshop) {
  const baseMaterial = MATERIALS_CATALOG.find((m) => m.id === input.materialId) || MATERIALS_CATALOG[0];

  const material =
    input.materialId === 'custom'
      ? {
          ...baseMaterial,
          name: input.customMaterialName || 'Material Especial',
          standard: input.customMaterialStandard || 'Personalizado',
          density: Math.max(0.5, Number(input.customDensity) || 7.85),
          machinability: Math.max(0.15, Number(input.customMachinability) || 0.7),
          costPerKg: Math.max(0, Number(input.customCostPerKg) || 15000),
        }
      : {
          ...baseMaterial,
          costPerKg:
            input.overrideCostPerKg !== '' && input.overrideCostPerKg != null
              ? Math.max(0, Number(input.overrideCostPerKg))
              : baseMaterial.costPerKg,
        };

  const tolerance = TOLERANCE_LEVELS.find((t) => t.id === input.toleranceId) || TOLERANCE_LEVELS[0];
  const finish = SURFACE_FINISHES.find((f) => f.id === input.finishId) || SURFACE_FINISHES[1];
  const qty = Math.max(1, Number(input.quantity) || 1);

  const allowanceL = Math.max(0, Number(input.allowanceLengthMm ?? 6));
  const allowanceRadial = Math.max(0, Number(input.allowanceRadialMm ?? 4));
  const scrapCutPct = Math.max(0, Number(input.cutScrapPercent ?? 8));

  const L = Math.max(5, Number(input.length) || 50);
  const W = Math.max(5, Number(input.width) || 50);
  const H = Math.max(5, Number(input.height) || 20);
  const D = Math.max(5, Number(input.diameter) || 50);
  const ID =
    input.shape === 'tubular' || input.shape === 'cylindrical'
      ? Math.max(0, Math.min(D - 4, Number(input.innerDiameter) || 0))
      : 0;

  const rawL = L + allowanceL;
  const rawD = D + allowanceRadial;
  const rawW = W + allowanceRadial;
  const rawH = H + allowanceRadial;

  let rawVolumeCm3 = 0;
  let netPartVolumeCm3 = 0;

  if (input.shape === 'cylindrical' || input.shape === 'tubular') {
    const outerR = rawD / 20;
    const innerR = ID > 0 ? Math.max(0, ID - 3) / 20 : 0;
    const lenCm = rawL / 10;
    rawVolumeCm3 = Math.PI * (outerR * outerR - innerR * innerR) * lenCm;

    const partOuterR = D / 20;
    const partInnerR = ID / 20;
    const partLenCm = L / 10;
    const solidPartCm3 = Math.PI * (partOuterR * partOuterR - partInnerR * partInnerR) * partLenCm;
    netPartVolumeCm3 = solidPartCm3 * (1 - (Number(input.removalPercent) || 25) / 100);
  } else {
    rawVolumeCm3 = (rawL / 10) * (rawW / 10) * (rawH / 10);
    const solidPartCm3 = (L / 10) * (W / 10) * (H / 10);
    netPartVolumeCm3 = solidPartCm3 * (1 - (Number(input.removalPercent) || 30) / 100);
  }

  const rawWeightKgPerPart = (rawVolumeCm3 * material.density) / 1000;
  const netWeightKgPerPart = (netPartVolumeCm3 * material.density) / 1000;
  const chipScrapKgPerPart = Math.max(0, rawWeightKgPerPart - netWeightKgPerPart);

  const totalMaterialKg = rawWeightKgPerPart * qty;
  const totalScrapKg = chipScrapKgPerPart * qty;
  const scrapPercent = rawWeightKgPerPart > 0 ? (chipScrapKgPerPart / rawWeightKgPerPart) * 100 : 0;

  const effectiveCostPerKg = input.clientSuppliedMaterial ? 0 : material.costPerKg;
  const materialCostPerPart = rawWeightKgPerPart * effectiveCostPerKg * (1 + scrapCutPct / 100);
  const totalMaterialCost = materialCostPerPart * qty;

  const volumeScale = Math.max(0.65, Math.min(3.5, Math.pow(rawVolumeCm3 / 280, 0.35)));
  const complexity = Math.max(0.8, Number(input.complexity) || 1.15);
  const holesFactor = 1 + Math.max(0, Number(input.holesCount) || 0) * 0.025;
  const weldLengthCm = Math.max(0, Number(input.weldLengthCm) || 0);
  const weldPasses = Math.max(1, Number(input.weldPasses) || 1);

  const selectedMethods = (input.methods || []).length > 0 ? input.methods : ['milling3'];
  const processOverrides = input.processOverrides || {};

  const operationsBreakdown = selectedMethods.map((methodId) => {
    const method = MACHINING_METHODS.find((m) => m.id === methodId) || MACHINING_METHODS[1];
    const hourlyRate = Number(workshop[method.rateKey]) || 95000;
    const override = processOverrides[methodId] || {};

    let autoCycleMin = 0;
    if (method.isWelding) {
      const speedCmMin = method.id === 'weld_mig' ? 26 : method.id === 'weld_smaw' ? 16 : 11;
      const effectiveWeldCm = weldLengthCm > 0 ? weldLengthCm : 25;
      autoCycleMin = ((effectiveWeldCm * weldPasses) / speedCmMin) * 1.45 + 6;
    } else {
      autoCycleMin =
        ((method.baseMinutes * volumeScale * complexity * tolerance.timeFactor * finish.factor) /
          material.machinability) *
        (methodId === 'drilling' ? holesFactor : 1);
    }

    const cycleMinPerPart =
      override.cycleMin !== undefined && override.cycleMin !== ''
        ? Math.max(0, Number(override.cycleMin))
        : Number(autoCycleMin.toFixed(1));

    const autoSetupMin = method.setupMinutes * (tolerance.timeFactor > 1.3 ? 1.2 : 1.0);
    const setupMin =
      override.setupMin !== undefined && override.setupMin !== ''
        ? Math.max(0, Number(override.setupMin))
        : Math.round(autoSetupMin);

    const totalMethodMin = setupMin + cycleMinPerPart * qty;
    const totalMethodHours = totalMethodMin / 60;
    const cost = totalMethodHours * hourlyRate;

    return {
      id: method.id,
      group: method.group,
      groupLabel: method.groupLabel,
      name: method.name,
      isWelding: Boolean(method.isWelding),
      hourlyRate,
      setupMin,
      cycleMinPerPart: Number(cycleMinPerPart.toFixed(1)),
      totalHours: Number(totalMethodHours.toFixed(2)),
      cost: Math.round(cost),
    };
  });

  const totalSetupMinutes = operationsBreakdown.reduce((acc, op) => acc + op.setupMin, 0);
  const cycleMinutesPerPart = operationsBreakdown.reduce((acc, op) => acc + op.cycleMinPerPart, 0);
  const totalMachiningHours = operationsBreakdown.reduce((acc, op) => acc + op.totalHours, 0);
  const totalMachiningCost = operationsBreakdown.reduce((acc, op) => acc + op.cost, 0);

  const cncConvCost = operationsBreakdown
    .filter((o) => !o.isWelding)
    .reduce((s, o) => s + o.cost, 0);
  const weldCost = operationsBreakdown
    .filter((o) => o.isWelding)
    .reduce((s, o) => s + o.cost, 0);
  const toolingCost = Math.round(
    (cncConvCost * 0.065) / material.machinability + weldCost * 0.14
  );

  const extraFixedCost = Math.max(0, Number(input.extraCost) || 0);
  const shippingCost = Math.max(0, Number(input.shippingCost) || 0);

  const directCost = totalMaterialCost + totalMachiningCost + toolingCost + extraFixedCost + shippingCost;
  const activeMargin =
    input.customMarginPercent !== '' && input.customMarginPercent != null
      ? Math.max(0, Number(input.customMarginPercent))
      : Math.max(0, Number(workshop.marginPercent) || 32);

  const grossBeforeDiscount = directCost * (1 + activeMargin / 100);
  const discountPct = Math.min(50, Math.max(0, Number(input.discountPercent) || 0));
  const discountAmount = Math.round(grossBeforeDiscount * (discountPct / 100));
  const subtotal = Math.round(grossBeforeDiscount - discountAmount);

  const activeTaxRate =
    input.taxExempt ? 0 : Math.max(0, Number(workshop.taxRate ?? 19));
  const taxAmount = Math.round(subtotal * (activeTaxRate / 100));
  const totalWithTax = subtotal + taxAmount;
  const unitPriceSubtotal = Math.round(subtotal / qty);

  const netMarginEffective = subtotal > 0 ? ((subtotal - directCost) / subtotal) * 100 : 0;

  const autoEstimatedDays = Math.max(2, Math.ceil(totalMachiningHours / 7.5) + 1);
  const estimatedDays =
    input.manualDeliveryDays !== '' && input.manualDeliveryDays != null
      ? Math.max(1, Number(input.manualDeliveryDays))
      : autoEstimatedDays;

  return {
    material,
    tolerance,
    finish,
    activeMargin,
    activeTaxRate,
    rawStockLabel:
      input.shape === 'tubular'
        ? `Tubo / Camisa Ø${rawD} × Ø${Math.max(0, ID - 3)} × ${rawL} mm`
        : input.shape === 'cylindrical'
        ? `Barra Ø${rawD} × ${rawL} mm`
        : `Platina / Bloque ${rawL} × ${rawW} × ${rawH} mm`,
    rawWeightKgPerPart: Number(rawWeightKgPerPart.toFixed(2)),
    netWeightKgPerPart: Number(netWeightKgPerPart.toFixed(2)),
    totalMaterialKg: Number(totalMaterialKg.toFixed(2)),
    totalScrapKg: Number(totalScrapKg.toFixed(2)),
    scrapPercent: Number(scrapPercent.toFixed(1)),
    totalMaterialCost: Math.round(totalMaterialCost),
    operationsBreakdown,
    totalSetupMinutes,
    cycleMinutesPerPart: Number(cycleMinutesPerPart.toFixed(1)),
    totalMachiningHours: Number(totalMachiningHours.toFixed(2)),
    totalMachiningCost: Math.round(totalMachiningCost),
    toolingCost,
    extraFixedCost,
    shippingCost,
    directCost: Math.round(directCost),
    discountAmount,
    subtotal,
    taxAmount,
    totalWithTax,
    unitPriceSubtotal,
    netMarginEffective: Number(netMarginEffective.toFixed(1)),
    estimatedDays,
  };
}

/**
 * Cruza CRM + Pipeline + Cotizador + Capacidad del Taller para generar alertas en vivo.
 */
export function computeCentralizedIntelligence({ clients, quotes, workshop, quoteDraft, quoteCalc }) {
  const activePipeline = clients.filter((c) => c.stage !== 'perdido');
  const hotLeads = clients.filter(
    (c) => c.stage === 'cotizado' || c.stage === 'negociacion' || c.stage === 'analisis_ia'
  );
  const committedHours =
    quotes.reduce((s, q) => s + (Number(q.totalMachiningHours) || 0), 0) +
    quoteCalc.totalMachiningHours;
  const capacity = Math.max(40, Number(workshop.weeklyCapacityHours) || 160);
  const utilizationPct = Math.min(130, Math.round((committedHours / capacity) * 100));

  const alerts = [];
  const hasWelding = quoteCalc.operationsBreakdown.some((o) => o.isWelding);
  const hasCnc = quoteCalc.operationsBreakdown.some((o) => o.group === 'cnc');
  const hasConv = quoteCalc.operationsBreakdown.some((o) => o.group === 'conventional');

  if (hasWelding && !quoteCalc.material.weldable) {
    alerts.push({
      level: 'warning',
      title: `Alerta Metalúrgica (${quoteCalc.material.standard})`,
      detail:
        'Material de medio/alto carbono o aleado: requiere precalentamiento (250–300 °C), electrodo bajo hidrógeno y alivio de tensiones para evitar fisuras.',
    });
  }

  if (quoteDraft.quantity <= 3 && hasCnc && !hasConv) {
    alerts.push({
      level: 'info',
      title: 'Optimización Lote Corto (CNC vs. Convencional)',
      detail:
        'Para lotes de 1–3 piezas, evalúa Torno Paralelo o Fresadora Convencional para reducir minutos de programación y setup CNC.',
    });
  }

  if (quoteDraft.quantity >= 15 && hasConv && !hasCnc) {
    alerts.push({
      level: 'info',
      title: 'Escalabilidad a CNC Recomendada',
      detail: `Con ${quoteDraft.quantity} piezas en proceso convencional, migrar a Torno/Centro CNC puede reducir el tiempo de ciclo unitario ~35%.`,
    });
  }

  if (quoteCalc.netMarginEffective < 20) {
    alerts.push({
      level: 'danger',
      title: 'Margen Neto Bajo (< 20%)',
      detail: `El margen efectivo actual es ${quoteCalc.netMarginEffective}%. Ajusta descuento o incrementa margen antes de enviar al cliente.`,
    });
  }

  if (!workshop.geminiApiKey) {
    alerts.push({
      level: 'neutral',
      title: 'Gemini Vision Listo para Conectar',
      detail:
        'Configura tu API Key de Gemini para extraer cotas reales automáticamente desde fotos de planos, PDF o bosquejos de WhatsApp.',
    });
  }

  return {
    committedHours: Number(committedHours.toFixed(1)),
    capacity,
    utilizationPct,
    hotLeadsCount: hotLeads.length,
    pipelineValue: activePipeline.reduce((s, c) => s + (Number(c.estimatedValue) || 0), 0),
    topOpportunity:
      [...hotLeads].sort((a, b) => (b.estimatedValue || 0) - (a.estimatedValue || 0))[0] || null,
    alerts,
  };
}
