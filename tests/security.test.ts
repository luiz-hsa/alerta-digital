import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHECKLIST_ITEMS,
  EMERGENCY_SITUATIONS,
  GOLDEN_RULES,
  HELP_CHANNELS,
  QUICK_TIPS,
  QUIZ_SCENARIOS,
  THREATS,
} from '../src/data/securityContent.ts';
import {
  evaluateQuiz,
  formatChecklistText,
  getAdjacentThreats,
  getChecklistMessage,
  getRecommendedThreats,
  getThreat,
  groupChecklist,
  summarizeChecklist,
  type QuizAnswers,
} from '../src/utils/securityLogic.ts';

test('há 8 perigos completos, com slugs únicos e todos os blocos preenchidos', () => {
  assert.equal(THREATS.length, 8);
  assert.equal(new Set(THREATS.map((t) => t.slug)).size, 8);
  THREATS.forEach((t, i) => {
    assert.equal(t.number, String(i + 1).padStart(2, '0'));
    for (const field of ['title', 'tagline', 'summary', 'assistantQuestion'] as const) {
      assert.ok(t[field].trim().length > 10, `${t.slug}.${field}`);
    }
    assert.ok(t.category.trim().length >= 3, `${t.slug}.category`);
    for (const list of ['howItWorks', 'warningSigns', 'protect', 'ifHappened'] as const) {
      assert.ok(t[list].length >= 3, `${t.slug}.${list}`);
    }
  });
});

test('exemplos de golpe: todo sinal citado nos trechos existe e todo sinal tem trecho', () => {
  for (const t of THREATS) {
    if (!t.example) continue;
    const flagIds = new Set(t.example.flags.map((f) => f.id));
    const usedIds = new Set(t.example.segments.flatMap((s) => (s.flag ? [s.flag] : [])));
    for (const id of usedIds) assert.ok(flagIds.has(id), `${t.slug}: sinal "${id}" sem explicação`);
    for (const id of flagIds) assert.ok(usedIds.has(id), `${t.slug}: sinal "${id}" sem trecho no texto`);
  }
  assert.ok(THREATS.filter((t) => t.example).length >= 3);
});

test('cada perigo aponta para uma situação de emergência que existe', () => {
  const ids = new Set(EMERGENCY_SITUATIONS.map((e) => e.id));
  assert.equal(EMERGENCY_SITUATIONS.length, 6);
  for (const t of THREATS) {
    if (t.emergencyId) assert.ok(ids.has(t.emergencyId), `${t.slug} -> ${t.emergencyId}`);
  }
  for (const e of EMERGENCY_SITUATIONS) {
    assert.ok(e.now.length >= 3 && e.next.length >= 3 && e.evidence.length >= 3, e.id);
  }
});

test('dicas rápidas e cenários do teste apontam para perigos válidos', () => {
  const slugs = new Set(THREATS.map((t) => t.slug));
  for (const tip of QUICK_TIPS) assert.ok(slugs.has(tip.threatSlug), tip.id);
  for (const s of QUIZ_SCENARIOS) assert.ok(slugs.has(s.threatSlug), s.id);
  for (const t of THREATS) assert.ok(QUICK_TIPS.some((q) => q.threatSlug === t.slug), `sem dica para ${t.slug}`);
});

test('regras de ouro, canais de ajuda e checklist estão completos', () => {
  assert.equal(GOLDEN_RULES.length, 5);
  assert.ok(HELP_CHANNELS.some((c) => c.phone === '190'));
  assert.ok(HELP_CHANNELS.some((c) => c.phone === '100'));
  for (const c of HELP_CHANNELS) {
    if (c.href) assert.match(c.href, /^https:\/\//, c.id);
    assert.ok(c.href || c.phone || c.what.length > 20, c.id);
  }
  assert.equal(new Set(CHECKLIST_ITEMS.map((i) => i.id)).size, CHECKLIST_ITEMS.length);
  assert.ok(groupChecklist().length >= 4);
});

test('o teste mistura golpes e mensagens legítimas', () => {
  const scams = QUIZ_SCENARIOS.filter((s) => s.isScam).length;
  assert.ok(scams >= 4 && scams < QUIZ_SCENARIOS.length - 1);
});

test('navega entre perigos e trata slug inexistente', () => {
  assert.equal(getThreat('phishing')?.number, '01');
  assert.equal(getThreat('nao-existe'), undefined);
  assert.equal(getAdjacentThreats('phishing').prev, null);
  assert.equal(getAdjacentThreats('phishing').next?.slug, THREATS[1].slug);
  assert.equal(getAdjacentThreats(THREATS[7].slug).next, null);
});

test('pontua o teste: tudo certo, parcial, e identifica tipo de erro', () => {
  const perfect: QuizAnswers = {};
  for (const s of QUIZ_SCENARIOS) perfect[s.id] = s.isScam ? 'scam' : 'legit';
  const r1 = evaluateQuiz(perfect);
  assert.equal(r1.correct, QUIZ_SCENARIOS.length);
  assert.equal(r1.wrong.length, 0);
  assert.match(r1.headline, /Excelente/);

  const allScam: QuizAnswers = {};
  for (const s of QUIZ_SCENARIOS) allScam[s.id] = 'scam';
  const r2 = evaluateQuiz(allScam);
  assert.equal(r2.missedScams, 0);
  assert.equal(r2.falseAlarms, QUIZ_SCENARIOS.filter((s) => !s.isScam).length);
  assert.ok(getRecommendedThreats(r2).length >= 1);

  const allLegit: QuizAnswers = {};
  for (const s of QUIZ_SCENARIOS) allLegit[s.id] = 'legit';
  const r3 = evaluateQuiz(allLegit);
  assert.equal(r3.missedScams, QUIZ_SCENARIOS.filter((s) => s.isScam).length);
  assert.match(r3.headline, /reforçar/);

  const partial = evaluateQuiz({ [QUIZ_SCENARIOS[0].id]: 'scam' });
  assert.equal(partial.answered, 1);
  assert.match(partial.headline, /Responda todas/);
});

test('resume o checklist, escolhe 3 prioridades e gera texto para copiar', () => {
  const empty = summarizeChecklist([]);
  assert.equal(empty.percent, 0);
  assert.equal(empty.priorities.length, 3);
  assert.ok(empty.priorities.every((i) => i.priority === 1));

  const all = summarizeChecklist(CHECKLIST_ITEMS.map((i) => i.id));
  assert.equal(all.percent, 100);
  assert.equal(all.priorities.length, 0);
  assert.match(getChecklistMessage(100), /Parabéns/);
  assert.match(getChecklistMessage(0), /Marque/);

  const text = formatChecklistText(['2fa-email', 'backup']);
  assert.match(text, /Meu Plano de Segurança Digital/);
  assert.match(text, /FAZER PRIMEIRO/);
  assert.match(text, /✓ Verificação em duas etapas no e-mail principal/);
  // O item já feito não pode aparecer entre as prioridades.
  const priorityBlock = text.split('JÁ FAÇO')[0];
  assert.doesNotMatch(priorityBlock, /Verificação em duas etapas no e-mail principal/);
});
