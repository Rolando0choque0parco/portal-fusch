import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore'
import type { ActivityItem } from '../data/activities'
import { db } from '../firebase/firebaseConfig'

type Section = 'activities' | 'members' | 'careers'
type Entry = { id: number }

export const activityCategories = {
  ayuda: { categoryLabel: 'Ayudas solidarias', badgeColor: '#9f1239' },
  onomastico: { categoryLabel: 'Onomásticos', badgeColor: '#92400e' },
  especial: { categoryLabel: 'Días especiales', badgeColor: '#6b21a8' },
  gestion: { categoryLabel: 'Gestión universitaria', badgeColor: '#1e40af' },
  social: { categoryLabel: 'Compromiso social', badgeColor: '#166534' },
  directiva: { categoryLabel: 'Miembros · Fotos de la junta directiva', badgeColor: '#831932' },
}

export const solidarityDuration = 7 * 24 * 60 * 60 * 1000

export function publicationTime(activity: ActivityItem) {
  return activity.publishedAt ?? Date.parse(publicationDay(activity) + 'T00:00:00-05:00')
}

export function activeSolidarity(items: ActivityItem[], now: number) {
  return items.filter(item => {
    const start = publicationTime(item)
    return item.category === 'ayuda' && start <= now && now < start + solidarityDuration
  }).sort((a, b) => publicationTime(b) - publicationTime(a) || b.id - a.id)
}

export function isAnnouncement(activity: ActivityItem) {
  return activity.category === 'ayuda' || activity.category === 'onomastico' || activity.category === 'especial'
}

export function isBoardPublication(activity: ActivityItem) {
  return activity.category === 'directiva' || (activity.id === 20 && activity.category === 'gestion' && activity.publishedAt === undefined)
}

export function usePublicationClock(items: ActivityItem[]) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const boundaries = items.filter(item => item.category === 'ayuda')
      .flatMap(item => [publicationTime(item), publicationTime(item) + solidarityDuration])
      .filter(time => time > now)
    const next = Math.min(...boundaries)
    const refresh = () => setNow(Date.now())
    const delay = Math.max(1, Math.min(next - Date.now(), 2147483647))
    const timer = Number.isFinite(next) ? window.setTimeout(refresh, delay) : undefined
    window.addEventListener('focus', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [items, now])
  return now
}

const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function publicationDay(activity: ActivityItem) {
  if (activity.publishedOn) return activity.publishedOn
  const match = /^(?:(\d+) de )?(\w+), (\d{4})$/i.exec(activity.date)
  if (!match) return ''
  const month = months.indexOf(match[2].toLowerCase()) + 1
  return month ? match[3] + '-' + String(month).padStart(2, '0') + '-' + (match[1] || '01').padStart(2, '0') : ''
}

export function sortActivities(items: ActivityItem[]) {
  return [...items].sort((a, b) => publicationDay(b).localeCompare(publicationDay(a)) || b.id - a.id)
}

export function usePortalContent<T extends Entry>(section: Section, defaults: T[]) {
  const [state, setState] = useState({ items: defaults, ready: false, failed: false })

  useEffect(() => onSnapshot(collection(db, section), snapshot => {
    const entries = new Map(defaults.map(item => [item.id, item]))
    for (const record of snapshot.docs) {
      const id = Number(record.id)
      const { hidden, item } = record.data()
      if (hidden) entries.delete(id)
      else if (item && Number.isSafeInteger(id)) entries.set(id, { ...item, id } as T)
    }
    setState({ items: [...entries.values()], ready: true, failed: false })
  }, () => setState(previous => ({ ...previous, failed: true }))), [section, defaults])

  return state
}

export function savePortalContent<T extends Entry>(section: Section, item: T) {
  return setDoc(doc(db, section, String(item.id)), { hidden: false, item })
}

export function hidePortalContent(section: Section, id: number) {
  return setDoc(doc(db, section, String(id)), { hidden: true })
}

export function contentId() {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2))
  // Firestore accepts up to 14 digits. Reserve IDs below 1000 for the initial catalog.
  return (high % 16384) * 4294967296 + low + 1000
}

export function mediaUrl(value: string) {
  return /^\/images\/(?![\\/])/.test(value) || /^https:\/\/[^\s/]+/i.test(value)
}

