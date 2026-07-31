import type { BoardItem } from './types'

function toIcsDate(date: string): string {
  return new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

export function buildIcs(items: BoardItem[]): string {
  const events = items
    .filter((item) => item.dueDate)
    .map((item) => {
      const dtStart = toIcsDate(item.dueDate as string)
      return [
        'BEGIN:VEVENT',
        `UID:${item.id}@flighboard`,
        `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
        `DTSTART:${dtStart}`,
        `SUMMARY:${item.title.replace(/[,;\\]/g, ' ')}`,
        `DESCRIPTION:${(item.description ?? '').replace(/[,;\\]/g, ' ')}`,
        'END:VEVENT',
      ].join('\n')
    })

  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Flighboard//EN', ...events, 'END:VCALENDAR'].join('\n')
}

export function downloadIcs(items: BoardItem[]): void {
  const blob = new Blob([buildIcs(items)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'flighboard.ics'
  a.click()
  URL.revokeObjectURL(url)
}
