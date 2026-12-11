import { getMemberDashboard } from '../db/portal.ts';
import {
  formatProjectStageLabel,
  SIP_TIERS,
  type SipTier,
} from './sip-catalog.ts';

export interface AssistantTurn {
  role: 'user' | 'model';
  text: string;
}

const SLA_BY_TIER: Record<SipTier, string> = {
  essential: 'menos de 24 horas hábiles (prioridad estándar)',
  plus: 'menos de 8 horas hábiles (prioridad media-alta y sesiones 1 a 1)',
  premium: 'menos de 2 horas hábiles (prioridad absoluta y escuadrón dedicado)',
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export async function askPortalProjectAssistant(params: {
  memberId: number;
  question: string;
  history?: AssistantTurn[];
}): Promise<string> {
  const dashboard = await getMemberDashboard(params.memberId);
  if (!dashboard) {
    const err = new Error('No se encontró el perfil del asociado.') as Error & {
      statusCode?: number;
    };
    err.statusCode = 404;
    throw err;
  }

  const { member, projects, contracts, benefits } = dashboard;
  const tier = (member.sipTier as SipTier) || 'essential';
  const tierMeta = SIP_TIERS[tier] ?? SIP_TIERS.essential;
  const slaText = SLA_BY_TIER[tier] ?? SLA_BY_TIER.essential;
  const q = normalizeText(params.question);

  const pendingContract = contracts.find(
    (c) => c.status === 'pendiente_firma'
  );
  const signedContract = contracts.find((c) => c.status === 'firmado');
  const eligibleBenefits = benefits.filter((b) => b.eligible);

  // 1. Preguntas sobre tiempo de respuesta / SLA
  if (/(sla|tiempo|respuesta|demora|horario|urgente|prioridad)/.test(q)) {
    return `Con tu plan ${tierMeta.name}, tu tiempo de respuesta SLA garantizado es de ${slaText}. Si necesitas atención prioritaria o un ajuste puntual fuera del alcance actual, puedes activar un beneficio en "Mis Beneficios" o escribir a contacto@prisma.co / WhatsApp +57 320 287 5610.`;
  }

  // 2. Preguntas sobre etapas del flujo SIP
  if (/(etapa|flujo|proceso|fase|entrega|como funciona)/.test(q)) {
    return 'Todo proyecto SIP avanza en 4 etapas: Descubrimiento → Diseño → Construcción → Entrega. Cada hito que completamos actualiza automáticamente el porcentaje de avance en tu pestaña "Mis Proyectos".';
  }

  // 3. Preguntas sobre contratos, firma o PDF
  if (/(contrato|folio|firma|firmar|pdf|otrosi|documento)/.test(q)) {
    if (pendingContract) {
      return `Tienes el documento ${pendingContract.folio} (${SIP_TIERS[pendingContract.sipTier as SipTier]?.name ?? pendingContract.sipTier}) pendiente de firma en "Mi Plan". Desde allí puedes revisar sus cláusulas, firmar digitalmente en pantalla y descargar el borrador o contrato oficial en PDF.`;
    }
    if (signedContract) {
      return `Tu contrato vigente es el folio ${signedContract.folio} (${SIP_TIERS[signedContract.sipTier as SipTier]?.name ?? signedContract.sipTier}). Puedes consultar sus cláusulas y descargarlo en PDF en cualquier momento desde "Mi Plan → Acceso a contratos virtuales".`;
    }
    return 'Todos tus contratos virtuales y folios quedan disponibles en "Mi Plan → Acceso a contratos virtuales" con vista de cláusulas y descarga directa en PDF.';
  }

  // 4. Preguntas sobre beneficios o escalamiento de plan
  if (/(beneficio|plan|escalar|subir|upgrade|essential|plus|premium|redimir)/.test(q)) {
    const activeCount = benefits.filter((b) => b.redemption !== null).length;
    return `Actualmente tienes ${tierMeta.name} con ${eligibleBenefits.length} beneficios incluidos (${activeCount} solicitados). Puedes activarlos desde "Mis Beneficios" o solicitar un ascenso de nivel desde "Mi Plan".`;
  }

  // 5. Preguntas sobre cómo solicitar proyecto o ajustes de alcance
  if (/(solicitar|nuevo|iniciar|ajuste|cambio|alcance|soporte|ayuda|contacto)/.test(q)) {
    return 'Para lanzar un nuevo proyecto ve a "Mis Proyectos" y pulsa "Solicitar proyecto" (puedes elegir solución, beneficio SIP e hitos iniciales). Para cambios de alcance en un proyecto en curso, solicita una revisión desde "Mis Beneficios" o contáctanos por WhatsApp al +57 320 287 5610.';
  }

  // 6. Estado real de proyectos e hitos (default informativo si pregunta por proyectos o estado general)
  if (projects.length === 0) {
    return `Hola ${member.fullName.split(' ')[0]}, aún no tienes proyectos activos registrados en tu plan ${tierMeta.name}. Puedes iniciar el primero desde "Mis Proyectos → Solicitar proyecto" y hacer seguimiento de cada hito en tiempo real.`;
  }

  const projectLines = projects.slice(0, 4).map((p) => {
    const done = p.milestones.filter((m) => m.completed).length;
    const nextPending = p.milestones.find((m) => !m.completed);
    const nextText = nextPending
      ? ` · Siguiente hito: ${nextPending.title}`
      : ' · Todos los hitos completados';
    return `• ${p.title}: ${formatProjectStageLabel(p.stage)} (${p.progress}%, ${done}/${p.milestones.length} hitos)${nextText}`;
  });

  const extra =
    projects.length > 4
      ? `\nAdemás tienes ${projects.length - 4} proyecto(s) más en "Mis Proyectos".`
      : '';

  return `Resumen de tus ${projects.length} proyecto(s) activo(s) en ${tierMeta.name} (SLA ${slaText}):\n${projectLines.join('\n')}${extra}`;
}
