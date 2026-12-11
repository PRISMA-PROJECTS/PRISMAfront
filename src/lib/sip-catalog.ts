export type MemberRole = 'admin' | 'preasociado' | 'asociado';
export type SipTier = 'essential' | 'plus' | 'premium';
export type ContractStatus = 'pendiente_firma' | 'firmado' | 'anulado';
export type ProjectStage =
  | 'descubrimiento'
  | 'diseno'
  | 'construccion'
  | 'entrega';
export type RedemptionStatus = 'solicitado' | 'activo' | 'completado';

export interface SipTierMeta {
  id: SipTier;
  name: string;
  tagline: string;
  rhythmLabel: string;
  summary: string;
  accentHex: string;
  surfaceClass: string;
  rank: number;
  clauses: string[];
}

export const SIP_TIERS: Record<SipTier, SipTierMeta> = {
  essential: {
    id: 'essential',
    name: 'SIP Essential',
    tagline: 'Base estratégica y desarrollo optimizado',
    rhythmLabel: 'Orientación base · Inicio',
    summary:
      'Acceso al ecosistema PRISMA con diagnóstico técnico inicial, condiciones preferenciales en proyectos y redención de beneficios base.',
    accentHex: '#4F7BFF',
    surfaceClass:
      'bg-gradient-to-br from-[#0F1B3D] via-[#17306E] to-[#2652B8] text-white',
    rank: 1,
    clauses: [
      'Acceso preferencial a módulos web, automatización base e integraciones puntuales bajo tarifa de asociado.',
      'Una sesión inicial de arquitectura y diagnóstico estratégico para definir prioridades técnicas.',
      'Canal directo de soporte asíncrono y tablero SIP para trazabilidad de entregables e hitos.',
    ],
  },
  plus: {
    id: 'plus',
    name: 'SIP Plus',
    tagline: 'Acompañamiento continuo y asesorías 1 a 1',
    rhythmLabel: 'Asesorías 1 a 1 · Periódicas',
    summary:
      'Plan recomendado para empresas en crecimiento que requieren evolución constante, automatización de flujos y prioridad de ejecución.',
    accentHex: '#FF2FA8',
    surfaceClass:
      'bg-gradient-to-br from-[#2B0C45] via-[#6B1FA6] to-[#C81E78] text-white',
    rank: 2,
    clauses: [
      'Incluye todos los beneficios de SIP Essential más sesiones periódicas 1 a 1 de producto y arquitectura.',
      'Prioridad media-alta en cola de desarrollo para aplicaciones, tableros y automatizaciones con IA.',
      'Auditoría trimestral de rendimiento, seguridad y oportunidades de optimización operativa.',
    ],
  },
  premium: {
    id: 'premium',
    name: 'SIP Premium',
    tagline: 'Dirección técnica integral y escuadrón dedicado',
    rhythmLabel: 'Dirección continua · Integral',
    summary:
      'Alianza tecnológica de máximo nivel con acompañamiento directivo, prioridad absoluta de entregas e innovación a medida.',
    accentHex: '#FF7A2F',
    surfaceClass: 'bg-[#0B0B0D] text-white',
    rank: 3,
    clauses: [
      'Dirección técnica y de producto continua junto al equipo senior de PRISMA con entregas continuas.',
      'Prioridad máxima en desarrollo de software a la medida, ecosistemas multi-agente y diseño de interfaz.',
      'Cobertura integral de monitoreo evolutivo, soporte preferencial y mesas ejecutivas mensuales.',
    ],
  },
};

export interface SeedBenefitInput {
  code: string;
  title: string;
  description: string;
  category: string;
  minTier: SipTier;
  highlightLabel: string;
  sortOrder: number;
}

export const INITIAL_SIP_BENEFITS: SeedBenefitInput[] = [
  {
    code: 'diagnostico-arquitectura',
    title: 'Diagnóstico técnico y hoja de ruta',
    description:
      'Evaluación estructurada de tu infraestructura actual, cuellos de botella y oportunidades de automatización.',
    category: 'Estrategia',
    minTier: 'essential',
    highlightLabel: 'Incluido en Essential+',
    sortOrder: 1,
  },
  {
    code: 'tarifa-asociado-proyectos',
    title: 'Tarifa preferencial en nuevos desarrollos',
    description:
      'Condiciones económicas exclusivas para asociados SIP al iniciar páginas web, software o flujos automatizados.',
    category: 'Desarrollo',
    minTier: 'essential',
    highlightLabel: 'Exclusivo asociados',
    sortOrder: 2,
  },
  {
    code: 'soporte-evolutivo-prioritario',
    title: 'Ventana de soporte y ajustes rápidos',
    description:
      'Canal directo en portal para solicitar ajustes menores, mejoras visuales y mantenimiento preventivo.',
    category: 'Operación',
    minTier: 'essential',
    highlightLabel: 'Essential+',
    sortOrder: 3,
  },
  {
    code: 'asesoria-1a1-producto',
    title: 'Sesión 1 a 1 de arquitectura y producto',
    description:
      'Mesa de trabajo privada con el equipo PRISMA para revisar métricas, integraciones y próximos sprints.',
    category: 'Acompañamiento',
    minTier: 'plus',
    highlightLabel: 'Incluido en Plus+',
    sortOrder: 4,
  },
  {
    code: 'auditoria-ux-conversion',
    title: 'Auditoría de interfaz y conversión digital',
    description:
      'Revisión detallada de experiencia de usuario, tiempos de carga y puntos de fricción en tus canales digitales.',
    category: 'Diseño',
    minTier: 'plus',
    highlightLabel: 'Plus+',
    sortOrder: 5,
  },
  {
    code: 'celula-automatizacion-ia',
    title: 'Sprint de automatización operativa con IA',
    description:
      'Implementación guiada de flujos automatizados para CRM, reportes o atención operativa sin fricción manual.',
    category: 'Automatización',
    minTier: 'plus',
    highlightLabel: 'Plus+',
    sortOrder: 6,
  },
  {
    code: 'direccion-tecnica-continua',
    title: 'Dirección técnica integral (Fractional CTO)',
    description:
      'Acompañamiento estratégico permanente en decisiones de arquitectura, proveedores, nube y escalamiento.',
    category: 'Dirección',
    minTier: 'premium',
    highlightLabel: 'Exclusivo Premium',
    sortOrder: 7,
  },
  {
    code: 'prioridad-absoluta-entregas',
    title: 'Prioridad máxima en cola de ingeniería',
    description:
      'Asignación prioritaria de capacidad de ingeniería y diseño para lanzamientos críticos de tu organización.',
    category: 'Ingeniería',
    minTier: 'premium',
    highlightLabel: 'Exclusivo Premium',
    sortOrder: 8,
  },
];

export function isTierEligible(memberTier: SipTier, requiredTier: SipTier): boolean {
  return SIP_TIERS[memberTier].rank >= SIP_TIERS[requiredTier].rank;
}

export function formatProjectStageLabel(stage: string): string {
  switch (stage) {
    case 'descubrimiento':
      return 'Descubrimiento';
    case 'diseno':
      return 'Diseño';
    case 'construccion':
      return 'Construcción';
    case 'entrega':
      return 'Entrega';
    default:
      return stage;
  }
}

export function generateContractTermsSnapshot(params: {
  folio: string;
  fullName: string;
  companyName: string;
  documentId: string;
  email: string;
  sipTier: SipTier;
  isUpgrade?: boolean;
}): string {
  const tierMeta = SIP_TIERS[params.sipTier];
  const titular = params.companyName.trim()
    ? `${params.fullName} en representación de ${params.companyName}`
    : params.fullName;
  const docText = params.documentId.trim()
    ? `identificado(a) con documento/NIT ${params.documentId}`
    : 'con identidad verificada mediante cuenta asociada';
  const tipoContrato = params.isUpgrade
    ? 'OTROSÍ DE ACTUALIZACIÓN DE MEMBRESÍA'
    : 'CONTRATO VIRTUAL DE VINCULACIÓN';

  return [
    `${tipoContrato} AL SISTEMA INTEGRAL PRISMA (SIP)`,
    `Folio oficial: ${params.folio}`,
    `Nivel contratado: ${tierMeta.name} (${tierMeta.rhythmLabel})`,
    '',
    `PRIMERA · PARTES: Entre PRISMA Studio (en adelante PRISMA), estudio colombiano de tecnología, automatización y diseño, y ${titular}, ${docText} y correo registrado ${params.email} (en adelante EL ASOCIADO), se suscribe el presente acuerdo virtual de vinculación al programa ${tierMeta.name}.`,
    '',
    `SEGUNDA · ALCANCE DEL NIVEL ${tierMeta.name.toUpperCase()}:`,
    ...tierMeta.clauses.map((clause, index) => `  ${index + 1}. ${clause}`),
    '',
    'TERCERA · PROPIEDAD INTELECTUAL Y CONFIDENCIALIDAD: Toda arquitectura, código fuente y activo diseñado específicamente para los proyectos contratados por EL ASOCIADO bajo el marco SIP contará con trazabilidad documental en el portal oficial y estricta reserva confidencial sobre datos de negocio.',
    '',
    'CUARTA · ACTIVACIÓN VIRTUAL: La firma manuscrita digital registrada en pantalla habilita de forma inmediata la condición de ASOCIADO activo, desbloquea el panel de beneficios SIP correspondientes al nivel suscrito y permite la descarga del comprobante PDF oficial.',
  ].join('\n');
}
