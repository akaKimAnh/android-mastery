export const intervals = [1, 3, 7, 14, 30] as const

export function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function schedule(now: Date, stage: number) {
  const date = new Date(now)
  date.setDate(date.getDate() + intervals[stage])
  return { stage, due: localDay(date) }
}

export function reschedule(now: Date, previousStage: number, remembered: boolean) {
  return schedule(now, remembered ? Math.min(previousStage + 1, intervals.length - 1) : 0)
}
