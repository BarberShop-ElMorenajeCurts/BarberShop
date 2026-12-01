import type { AppMode, BookingReceipt, Language } from './contracts'
export const CONSENT_KEY: string
export interface Measurement {
  configured: boolean
  choice(): 'granted' | 'denied' | null
  page(language: Language, mode: AppMode): void
  consent(value: 'granted' | 'denied'): void
  track(name: string, parameters?: { language?: Language; serviceId?: string }): boolean
  confirmed(receipt: BookingReceipt, parameters?: { language?: Language; serviceId?: string }): boolean
  link(href: string, language: Language): boolean
}
export function createMeasurement(options: {
  measurementId: string; origin: string; consentDays?: number
  environment: {
    now(): number; storage: Pick<Storage, 'getItem' | 'setItem'>; isPublicPage(): boolean
    disable(id: string, value: boolean): void; tag(...args: unknown[]): void
    load(id: string): void; clearCookies(): void; referrerOrigin(): string
  }
}): Measurement
