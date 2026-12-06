import 'reflect-metadata';
import { Module, Controller, Get, Post, Delete, Body, Param, Headers, Injectable, HttpException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PrismaClient } from '@prisma/client';
import { readFileSync, readdirSync } from 'fs';
import { Question, buildExam, buildPractice, grade, isCorrect, shuffle, unseenFirst, usable } from './exam';
import { fromRow, toRow } from './bank';
import { buildFeedback } from './feedback';

const DATA = process.env.DATA_DIR || '/app/data';
const readJson = (file: string) => JSON.parse(readFileSync(`${DATA}/${file}`, 'utf8'));
const meta = readJson('meta.json');
/** JSON files that feed the database. Ids already there are never overwritten. */
const files = (): Question[] => readdirSync(`${DATA}/bank`).filter(f => f.endsWith('.json')).sort().flatMap(f => readJson('bank/' + f));
type Bank = Map<string, Question>;

@Injectable() class Db extends PrismaClient {}

const publicQuestion = (q: Question) => ({ id: q.id, domain: q.domain, topic: q.topic, scenario: q.scenario, difficulty: q.difficulty, high_yield: q.high_yield, status: q.status, question: q.question, options: q.options, choose: q.correct.length, pt: { question: q.pt.question, options: q.pt.options } });
const solution = (q: Question) => ({ pt: { explanation_correct: q.pt.explanation_correct, explanation_wrong: q.pt.explanation_wrong, key_concept: q.pt.key_concept, memory_tip: q.pt.memory_tip, common_trap: q.pt.common_trap }, correct: q.correct, explanation_correct: q.explanation_correct, explanation_wrong: q.explanation_wrong, key_concept: q.key_concept, memory_tip: q.memory_tip, common_trap: q.common_trap, references: q.references });

@Controller() class Api {
  constructor(private db: Db) {}

  /** Read on each request, so that corrections made in the database show up at once. */
  private async bank(): Promise<Bank> {
    const rows = await this.db.question.findMany({ orderBy: { id: 'asc' } });
    return new Map(rows.map(r => [r.id, fromRow(r)]));
  }

  /** No password by design: the browser says who it is. */
  private async user(raw: unknown) {
    const id = Number(raw);
    const user = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await this.db.user.findUnique({ where: { id } }) : null;
    if (!user) throw new HttpException('Atualize a página e entre com seu nome. / Reload the page and sign in.', 401);
    return user;
  }

  /** Names offered on the entry screen. */
  @Get('users') async users() {
    const users = await this.db.user.findMany({ select: { id: true, name: true } });
    return users.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }

  /** Finds the user by name, creating it on first use. */
  @Post('session') async session(@Body() body: any) {
    const name = typeof body?.name === 'string' ? body.name.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
    if (!name || name.length > 40) throw new HttpException('Invalid name', 400);
    const nameKey = name.toLocaleLowerCase('pt-BR');
    const existing = await this.db.user.findUnique({ where: { nameKey } });
    const user = existing ?? await this.db.user.upsert({ where: { nameKey }, create: { name, nameKey }, update: {} });
    return { id: user.id, name: user.name, created: !existing };
  }

  private async studiedTopics(userId: number) {
    return (await this.db.studiedTopic.findMany({ where: { userId } })).map(r => r.topic);
  }

  @Get('studied') async studied(@Headers('x-user-id') uid: string) {
    return this.studiedTopics((await this.user(uid)).id);
  }

  @Post('studied') async setStudied(@Headers('x-user-id') uid: string, @Body() body: any) {
    const { id: userId } = await this.user(uid);
    const topic = body?.topic;
    if (typeof topic !== 'string' || !/^[1-5]\.\d{1,2}$/.test(topic)) throw new HttpException('Invalid topic', 400);
    if (body.studied) await this.db.studiedTopic.upsert({ where: { userId_topic: { userId, topic } }, create: { userId, topic }, update: {} });
    else await this.db.studiedTopic.deleteMany({ where: { userId, topic } });
    return { ok: true };
  }

  @Get('feedback') async feedback(@Headers('x-user-id') uid: string) {
    const { id: userId } = await this.user(uid);
    await this.closeExpired(userId);
    const rows = await this.db.attemptAnswer.findMany({ where: { correct: { not: null }, attempt: { userId } }, orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }] });
    const answers = rows.map(r => ({ questionId: r.questionId, correct: !!r.correct }));
    return { ...buildFeedback([...(await this.bank()).values()], meta.domains, answers, meta.exam.passingScore), studied: await this.studiedTopics(userId) };
  }

  @Get('health') async health() { return { ok: true, questions: await this.db.question.count() }; }

  @Get('meta') async meta() {
    return { ...meta, questions: [...(await this.bank()).values()].map(q => ({ id: q.id, domain: q.domain, scenario: q.scenario, difficulty: q.difficulty, high_yield: q.high_yield })) };
  }

  @Get('study') study() {
    const set = (suffix: string) => ({ flashcards: readJson(`study/flashcards${suffix}.json`), cheatsheets: readJson(`study/cheatsheets${suffix}.json`) });
    return { en: set(''), pt: set('.pt') };
  }

  /** Quick check at the end of a guide topic: answers go along and nothing is stored. */
  @Get('quiz/:topic') async quiz(@Param('topic') topic: string) {
    return [...(await this.bank()).values()].filter(q => q.topic === topic && q.status === 'ok').map(q => {
      const scenario = meta.scenarios.find((s: any) => s.id === q.scenario);
      return { ...publicQuestion(q), solution: solution(q), context: { name: scenario.name, name_pt: scenario.name_pt, context: scenario.context, context_pt: scenario.context_pt } };
    });
  }

  /** Questions the user has already answered at least once, in any mode. */
  private async answeredIds(userId: number) {
    const rows = await this.db.attemptAnswer.findMany({ where: { attempt: { userId } }, select: { questionId: true, selected: true } });
    return new Set(rows.filter(r => (r.selected as string[]).length).map(r => r.questionId));
  }

  /** Questions whose most recent graded answer is wrong. */
  private async wrongIds(userId: number, byId: Bank) {
    const rows = await this.db.attemptAnswer.findMany({ where: { correct: { not: null }, attempt: { userId } }, orderBy: { updatedAt: 'asc' } });
    const latest = new Map(rows.map(r => [r.questionId, r.correct]));
    return [...latest].filter(([id, ok]) => !ok && byId.has(id)).map(([id]) => id);
  }

  @Get('overview') async overview(@Headers('x-user-id') uid: string) {
    const { id: userId } = await this.user(uid);
    await this.closeExpired(userId);
    const byId = await this.bank();
    const attempts = await this.db.attempt.findMany({ where: { userId }, orderBy: { id: 'asc' }, include: { answers: true } });
    const domains: Record<string, { correct: number; total: number }> = {};
    const history = attempts.map(a => {
      const graded = a.answers.filter(r => r.correct !== null && byId.has(r.questionId));
      const byDomain: Record<string, { correct: number; total: number }> = {};
      for (const row of graded) {
        const d = String(byId.get(row.questionId)!.domain);
        for (const target of [byDomain, domains]) { const g = target[d] ??= { correct: 0, total: 0 }; g.total++; if (row.correct) g.correct++; }
      }
      // Finished exams use the stored result, which also counts unanswered items.
      const result = a.mode === 'exam' ? a.result as ReturnType<typeof grade> | null : null;
      return { id: a.id, mode: a.mode, startedAt: a.startedAt, finishedAt: a.finishedAt, size: (a.questionIds as string[]).length,
        answered: graded.length, correct: graded.filter(r => r.correct).length, byDomain: result?.byDomain || byDomain, score: result?.score ?? null, passed: result?.passed ?? null };
    });
    const open = attempts.filter(a => !a.finishedAt).reverse().map(a => ({ id: a.id, mode: a.mode, size: (a.questionIds as string[]).length, answered: a.answers.filter(r => (r.selected as string[]).length).length }));
    return { domains, history, open, wrong: (await this.wrongIds(userId, byId)).length };
  }

  @Post('attempts') async create(@Headers('x-user-id') uid: string, @Body() body: any) {
    const { id: userId } = await this.user(uid);
    const byId = await this.bank();
    const bank = [...byId.values()];
    const mode = body?.mode;
    const f = body?.filters || {};
    let ids: string[] = [];
    let scenarios: string[] = [];
    const ready = usable(bank);
    const seen = await this.answeredIds(userId);
    if (mode === 'exam') {
      const exam = buildExam(ready, meta.domains, meta.scenarios.map((s: any) => s.id), meta.exam.scenarios, Math.random, seen);
      ids = exam.questions.map(q => q.id); scenarios = exam.scenarios;
    } else if (mode === 'simulado') {
      const scenario = meta.scenarios.some((s: any) => s.id === body.scenario) ? body.scenario as string : undefined;
      const size = Math.min(Math.max(Number(body.size) || 20, 1), ready.length);
      ids = buildPractice(ready, meta.domains, size, scenario, Math.random, seen).map(q => q.id);
      if (scenario) scenarios = [scenario];
    } else if (mode === 'study') {
      ids = unseenFirst(ready.filter(q => (!f.domain || q.domain === Number(f.domain)) && (!f.scenario || q.scenario === f.scenario) &&
        (!f.difficulty || q.difficulty === f.difficulty) && (!f.highYield || q.high_yield)), seen).map(q => q.id);
    } else if (mode === 'review') {
      ids = shuffle(await this.wrongIds(userId, byId));
    } else throw new HttpException('Invalid mode', 400);
    if (!ids.length) throw new HttpException('No questions match', 400);
    const deadline = mode === 'exam' ? new Date(Date.now() + meta.exam.minutes * 60_000) : null;
    const attempt = await this.db.attempt.create({ data: { userId, mode, questionIds: ids, scenarios, deadline } });
    return this.view(attempt.id);
  }

  /** Attempt that belongs to the user asking for it. */
  private async own(uid: unknown, raw: string) {
    const { id } = await this.user(uid);
    const attempt = await this.load(raw);
    if (attempt.userId !== id) throw new HttpException('Attempt not found', 404);
    return attempt;
  }

  private async load(raw: string | number) {
    const id = Number(raw);
    if (!Number.isInteger(id)) throw new HttpException('Invalid attempt', 400);
    const attempt = await this.db.attempt.findUnique({ where: { id }, include: { answers: true } });
    if (!attempt) throw new HttpException('Attempt not found', 404);
    return attempt;
  }

  private async closeExpired(userId: number) {
    const expired = await this.db.attempt.findMany({ where: { userId, finishedAt: null, deadline: { lt: new Date() } } });
    for (const a of expired) await this.close(a.id);
  }

  private async close(id: number) {
    const attempt = await this.load(id);
    if (attempt.finishedAt) return;
    const byId = await this.bank();
    const questions = (attempt.questionIds as string[]).map(q => byId.get(q)).filter(Boolean) as Question[];
    const answers = Object.fromEntries(attempt.answers.map(r => [r.questionId, r.selected as string[]]));
    if (attempt.mode === 'exam') {
      for (const row of attempt.answers) {
        const q = byId.get(row.questionId);
        const selected = row.selected as string[];
        if (q && selected.length) await this.db.attemptAnswer.update({ where: { id: row.id }, data: { correct: isCorrect(q, selected) } });
      }
    }
    const finishedAt = attempt.deadline && attempt.deadline < new Date() ? attempt.deadline : new Date();
    await this.db.attempt.update({ where: { id }, data: { finishedAt, result: grade(questions, answers, meta.exam.passingScore) } });
  }

  private async view(id: number) {
    let attempt = await this.load(id);
    if (!attempt.finishedAt && attempt.deadline && attempt.deadline < new Date()) { await this.close(id); attempt = await this.load(id); }
    const byId = await this.bank();
    const rows = new Map(attempt.answers.map(r => [r.questionId, r]));
    const finished = !!attempt.finishedAt;
    const questions = (attempt.questionIds as string[]).filter(q => byId.has(q)).map(qid => {
      const q = byId.get(qid)!;
      const row = rows.get(qid);
      const selected = (row?.selected as string[]) || [];
      // Exam mode never reveals anything before the attempt is finished.
      const reveal = finished || (attempt.mode !== 'exam' && row?.correct != null);
      return { ...publicQuestion(q), selected, marked: !!row?.markedForReview, isCorrect: reveal ? isCorrect(q, selected) : null, solution: reveal ? solution(q) : null };
    });
    return { id: attempt.id, mode: attempt.mode, scenarios: attempt.scenarios, finished, result: attempt.result,
      // Remaining time is computed here so that a wrong tablet clock does not matter.
      remainingSeconds: attempt.deadline && !finished ? Math.max(0, Math.round((attempt.deadline.getTime() - Date.now()) / 1000)) : null, questions };
  }

  @Get('attempts/:id') async get(@Headers('x-user-id') uid: string, @Param('id') id: string) { return this.view((await this.own(uid, id)).id); }

  @Post('attempts/:id/answers') async answer(@Headers('x-user-id') uid: string, @Param('id') raw: string, @Body() body: any) {
    const attempt = await this.own(uid, raw);
    const byId = await this.bank();
    const q = byId.get(body?.questionId);
    if (!q || !(attempt.questionIds as string[]).includes(q.id)) throw new HttpException('Invalid question', 400);
    const selected: string[] = Array.isArray(body.selected) ? [...new Set<string>(body.selected)].sort() : [];
    if (selected.length > q.correct.length || selected.some(l => !Object.hasOwn(q.options, l))) throw new HttpException('Invalid selection', 400);
    if (attempt.finishedAt) throw new HttpException('Attempt already finished', 409);
    if (attempt.deadline && attempt.deadline < new Date()) { await this.close(attempt.id); throw new HttpException('Time is over', 409); }
    let correct: boolean | null = null;
    if (attempt.mode !== 'exam') {
      if (attempt.answers.find(r => r.questionId === q.id)?.correct != null) throw new HttpException('Question already answered', 409);
      if (selected.length === q.correct.length) correct = isCorrect(q, selected);
    }
    const data = { selected, markedForReview: !!body.marked, correct };
    await this.db.attemptAnswer.upsert({ where: { attemptId_questionId: { attemptId: attempt.id, questionId: q.id } }, create: { attemptId: attempt.id, questionId: q.id, ...data }, update: data });
    return this.view(attempt.id);
  }

  @Post('attempts/:id/finish') async finish(@Headers('x-user-id') uid: string, @Param('id') raw: string) {
    const attempt = await this.own(uid, raw);
    await this.close(attempt.id);
    return this.view(attempt.id);
  }

  @Delete('attempts/:id') async remove(@Headers('x-user-id') uid: string, @Param('id') raw: string) {
    const attempt = await this.own(uid, raw);
    await this.db.attempt.delete({ where: { id: attempt.id } });
    return { ok: true };
  }

  /** Full backup, including the questions, since the database is their source of truth. */
  @Get('export') async export() {
    return {
      users: await this.db.user.findMany({ include: { studied: true } }),
      attempts: await this.db.attempt.findMany({ include: { answers: true } }),
      questions: [...(await this.bank()).values()],
    };
  }
}
@Module({ controllers: [Api], providers: [Db] }) class App {}
/** Inserts the questions of data/bank that the database does not have yet. */
async function seed(db: PrismaClient) {
  const { count } = await db.question.createMany({ data: files().map(q => toRow(q) as any), skipDuplicates: true });
  console.log(`Questions added from data/bank: ${count}`);
}
async function main() {
  const app = await NestFactory.create(App);
  app.setGlobalPrefix('api');
  await seed(app.get(Db));
  await app.listen(3000, '0.0.0.0');
}
main();
