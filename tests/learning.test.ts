import assert from 'node:assert/strict'
import test from 'node:test'
import { grade } from '../src/assessment/grading.ts'
import { selectQuestions } from '../src/assessment/assessment.ts'
import { types } from '../src/curriculum/foundation/types.ts'
import { references } from '../src/curriculum/references.ts'
import { debugging } from '../src/curriculum/foundation/debugging.ts'
import { migrationStrategy } from '../src/curriculum/staff/migration.ts'
import { parseBackup } from '../src/progress/storage.ts'
import { cardKey, emptyProgress, recordAttempt, recordExamAttempt } from '../src/progress/model.ts'
import { localDay, reschedule, schedule } from '../src/review/schedule.ts'

const answers = { assign: 'alias', rebind: 'two', readonly: 'false', 'copy-list': ['alias', 'separate'], identity: ' === ' }

test('chấm theo tập đáp án, không phụ thuộc thứ tự chọn', () => {
  assert.deepEqual(grade(references.quiz, answers), { score: 100, mistakes: [], mastered: true })
  const extra = grade(references.quiz, { ...answers, 'copy-list': ['alias', 'separate', 'deep'] })
  assert.deepEqual(extra, { score: 80, mistakes: ['copy-list'], mastered: true })
})

test('sai câu trọng yếu chặn mastery dù đạt 80%', () => {
  assert.deepEqual(grade(references.quiz, { ...answers, assign: 'copy' }), {
    score: 80, mistakes: ['assign'], mastered: false,
  })
})

test('câu điền chấp nhận cách viết tương đương đã khai báo và giữ đúng chữ hoa trong mã', () => {
  const flag = debugging.quiz.find(question => question.id === 'staged-diff')!
  const term = migrationStrategy.quiz.find(question => question.id === 'cache')!
  const identifier = types.quiz.find(question => question.id === 'convert')!
  const questions = [flag, term, identifier]
  const valid = { [flag.id]: ' --staged ', [term.id]: 'Build   Cache', [identifier.id]: 'toDouble()' }
  assert.equal(grade(questions, valid).score, 100)
  assert.deepEqual(grade(questions, { ...valid, [identifier.id]: 'todouble()' }).mistakes, [identifier.id])
  assert.deepEqual(grade(questions, { ...valid, [term.id]: 'configuration cache' }).mistakes, [term.id])
})

test('lịch ôn dùng ngày địa phương và giữ nguyên ngày gốc', () => {
  const now = new Date(2026, 11, 31, 23, 55)
  assert.deepEqual(schedule(now, 0), { stage: 0, due: '2027-01-01' })
  assert.deepEqual(reschedule(now, 0, true), { stage: 1, due: '2027-01-03' })
  assert.deepEqual(reschedule(now, 4, true), { stage: 4, due: '2027-01-30' })
  assert.deepEqual(reschedule(now, 4, false), { stage: 0, due: '2027-01-01' })
  assert.equal(localDay(now), '2026-12-31')
})

test('ranh giới ngày đổi DST vẫn cộng theo ngày lịch', () => {
  assert.deepEqual(schedule(new Date(2026, 2, 7, 23, 40), 0), { stage: 0, due: '2026-03-08' })
  assert.deepEqual(schedule(new Date(2026, 9, 31, 23, 40), 0), { stage: 0, due: '2026-11-01' })
})

test('lưu lịch sử và chỉ mở lịch thẻ khi đạt mastery', () => {
  const now = new Date(2026, 11, 1, 16, 0)
  const tryOne = 'd11f55a1-3c55-4b80-a3c2-cc5ac299b0aa'
  const tryTwo = 'c4900ef5-82f4-47ba-a157-e0f8d7891470'
  const failed = recordAttempt(emptyProgress(), references, 'quiz', references.quiz, {}, tryOne, now)
  assert.equal(Object.keys(failed.reviews).length, 0)
  const passed = recordAttempt(failed, references, 'quiz', references.quiz, answers, tryTwo, now)
  assert.equal(passed.attempts.length, 2)
  assert.deepEqual(passed.reviews[cardKey(references.id, 'alias')], { stage: 0, due: '2026-12-02' })
  assert.deepEqual(parseBackup(JSON.stringify(passed)), passed)
})

test('backup từ chối phiên bản và ngày không hợp lệ', () => {
  assert.throws(() => parseBackup('{"version":2}'))
  assert.throws(() => parseBackup(JSON.stringify({ ...emptyProgress(), reviews: { card: { stage: 5, due: '2026-12-01' } } })))
  assert.throws(() => parseBackup(JSON.stringify({ ...emptyProgress(), reviews: { card: { stage: 1, due: '2026-02-30' } } })))
})

test('khôi phục sao lưu v1 giữ lại ghi chú, lịch sử và thẻ cũ', () => {
  const state = recordAttempt(emptyProgress(), references, 'quiz', references.quiz, answers,
    'd11f55a1-3c55-4b80-a3c2-cc5ac299b0aa', new Date(2026, 11, 1))
  const { examAttempts, ...base } = state
  assert.deepEqual(examAttempts, [])
  const lessons = { 'kotlin-references': { notes: 'Note', bookmark: true, visitedAt: new Date(2026, 11, 1).toISOString() } }
  const restored = parseBackup(JSON.stringify({ ...base, version: 1, lessons }))
  assert.deepEqual(restored, { ...state, lessons })
})

test('đề kiểm tra có ID theo bài, phương án làm lại và lịch sử độc lập', () => {
  const lessons = [references, types]
  const quiz = selectQuestions(lessons, 'quiz', 'level')
  const alternate = selectQuestions(lessons, 'retry', 'level')
  assert.equal(quiz.length, 10)
  assert.equal(new Set([...quiz, ...alternate].map(item => item.id)).size, 20)
  const placement = selectQuestions(lessons, 'quiz', 'placement')
  assert(placement.some(question => question.id.startsWith(references.id + '/')))
  assert(placement.some(question => question.id.startsWith(types.id + '/')))
  assert(placement.length < quiz.length)
  const state = recordExamAttempt(emptyProgress(), 'foundation', 'quiz', quiz, {},
    'c4900ef5-82f4-47ba-a157-e0f8d7891470', new Date(2026, 11, 2))
  assert.equal(state.examAttempts[0].scopeSize, 10)
  assert.deepEqual(state.attempts, [])
  assert.deepEqual(state.reviews, {})
  assert.deepEqual(parseBackup(JSON.stringify(state)), state)
})
