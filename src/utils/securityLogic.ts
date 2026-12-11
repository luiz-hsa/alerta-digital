import {
  CHECKLIST_ITEMS,
  QUIZ_SCENARIOS,
  THREATS,
  type ChecklistItem,
  type QuizScenario,
  type Threat,
} from '../data/securityContent.ts';

/* ------------------------------ Perigos ------------------------------ */

export function getThreat(slug: string | undefined): Threat | undefined {
  return THREATS.find((threat) => threat.slug === slug);
}

export function getAdjacentThreats(slug: string): { prev: Threat | null; next: Threat | null } {
  const index = THREATS.findIndex((threat) => threat.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? THREATS[index - 1] : null,
    next: index < THREATS.length - 1 ? THREATS[index + 1] : null,
  };
}

/* ------------------------------ Teste ------------------------------- */

export type QuizAnswers = Record<string, 'scam' | 'legit'>;

export interface QuizResult {
  total: number;
  answered: number;
  correct: number;
  wrong: QuizScenario[];
  missedScams: number;
  falseAlarms: number;
  headline: string;
  message: string;
}

export function isAnswerCorrect(scenario: QuizScenario, answer: 'scam' | 'legit'): boolean {
  return scenario.isScam === (answer === 'scam');
}

export function evaluateQuiz(answers: QuizAnswers): QuizResult {
  const total = QUIZ_SCENARIOS.length;
  let correct = 0;
  let answered = 0;
  let missedScams = 0;
  let falseAlarms = 0;
  const wrong: QuizScenario[] = [];

  for (const scenario of QUIZ_SCENARIOS) {
    const answer = answers[scenario.id];
    if (!answer) {
      continue;
    }
    answered += 1;
    if (isAnswerCorrect(scenario, answer)) {
      correct += 1;
    } else {
      wrong.push(scenario);
      if (scenario.isScam) {
        missedScams += 1;
      } else {
        falseAlarms += 1;
      }
    }
  }

  const ratio = total === 0 ? 0 : correct / total;
  let headline: string;
  let message: string;

  if (answered < total) {
    headline = 'Responda todas as situações para ver o resultado';
    message = '';
  } else if (correct === total) {
    headline = 'Excelente: você reconheceu todas as situações';
    message =
      'Você identificou os golpes e também as mensagens legítimas. Continue atento: golpistas mudam as histórias, mas quase sempre repetem a pressa e o pedido de dados ou dinheiro.';
  } else if (ratio >= 0.75) {
    headline = 'Muito bem, com alguns pontos para revisar';
    message =
      'Você reconhece a maioria das armadilhas. Veja abaixo o que escapou e leia os temas indicados para fechar essas brechas.';
  } else if (ratio >= 0.5) {
    headline = 'Atenção: alguns golpes passaram despercebidos';
    message =
      'É normal: esses golpes funcionam justamente por parecerem reais. Leia os temas indicados e refaça o teste depois.';
  } else {
    headline = 'Vale reforçar os cuidados antes de agir online';
    message =
      'Não se culpe: golpistas são profissionais em enganar. Comece pelas cinco regras de ouro e pelos temas indicados abaixo, e refaça o teste em seguida.';
  }

  if (answered === total && missedScams > 0 && falseAlarms > 0) {
    message += ' Você também desconfiou de mensagens legítimas: desconfiar é bom, mas confirmar pelo aplicativo oficial resolve a dúvida.';
  }

  return { total, answered, correct, wrong, missedScams, falseAlarms, headline, message };
}

export function getRecommendedThreats(result: QuizResult): Threat[] {
  const slugs = new Set(result.wrong.map((scenario) => scenario.threatSlug));
  return THREATS.filter((threat) => slugs.has(threat.slug));
}

/* ----------------------------- Checklist ----------------------------- */

export interface ChecklistSummary {
  done: ChecklistItem[];
  pending: ChecklistItem[];
  percent: number;
  priorities: ChecklistItem[];
}

export function summarizeChecklist(doneIds: string[]): ChecklistSummary {
  const doneSet = new Set(doneIds);
  const done = CHECKLIST_ITEMS.filter((item) => doneSet.has(item.id));
  const pending = CHECKLIST_ITEMS.filter((item) => !doneSet.has(item.id));
  const percent = CHECKLIST_ITEMS.length === 0 ? 0 : Math.round((done.length / CHECKLIST_ITEMS.length) * 100);
  const priorities = [...pending].sort((a, b) => a.priority - b.priority).slice(0, 3);
  return { done, pending, percent, priorities };
}

export function getChecklistMessage(percent: number): string {
  if (percent === 0) {
    return 'Marque o que você já faz. Os itens que faltarem viram o seu plano.';
  }
  if (percent < 40) {
    return 'Bom começo. Comece pelas três prioridades abaixo: elas bloqueiam os golpes mais comuns.';
  }
  if (percent < 80) {
    return 'Você já tem uma base sólida. Feche as lacunas que restam para ficar bem protegido.';
  }
  if (percent < 100) {
    return 'Quase lá! Faltam poucos itens para um nível de proteção muito bom.';
  }
  return 'Parabéns: todos os cuidados marcados. Revise esta lista de tempos em tempos e compartilhe com a família.';
}

export function formatChecklistText(doneIds: string[]): string {
  const { done, pending, percent, priorities } = summarizeChecklist(doneIds);
  const lines: string[] = ['Meu Plano de Segurança Digital', '==============================', `Proteção atual: ${percent}% (${done.length} de ${CHECKLIST_ITEMS.length} cuidados)`, ''];

  if (priorities.length > 0) {
    lines.push('FAZER PRIMEIRO (esta semana):');
    priorities.forEach((item, i) => lines.push(`${i + 1}. ${item.title}`));
    lines.push('');
  }

  const rest = pending.filter((item) => !priorities.includes(item));
  if (rest.length > 0) {
    lines.push('DEPOIS:');
    rest.forEach((item) => lines.push(`- ${item.title}`));
    lines.push('');
  }

  if (done.length > 0) {
    lines.push('JÁ FAÇO:');
    done.forEach((item) => lines.push(`✓ ${item.title}`));
    lines.push('');
  }

  lines.push('Regra de ouro: ninguém legítimo pede sua senha ou seu código. Na dúvida, pare e confirme por outro canal.');
  return lines.join('\n');
}

export function groupChecklist(): { group: string; items: ChecklistItem[] }[] {
  const groups: { group: string; items: ChecklistItem[] }[] = [];
  for (const item of CHECKLIST_ITEMS) {
    let entry = groups.find((g) => g.group === item.group);
    if (!entry) {
      entry = { group: item.group, items: [] };
      groups.push(entry);
    }
    entry.items.push(item);
  }
  return groups;
}
