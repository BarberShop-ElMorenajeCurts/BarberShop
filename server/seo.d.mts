import type { Catalog, Language } from '../src/lib/contracts'
export const HOME_METADATA: Record<Language, { title: string; description: string }>
export function homeUrl(origin: string, language?: Language): string
export function homeAlternates(origin: string): Array<{ language: string; url: string }>
export function localBusinessData(catalog: Catalog, origin: string, language?: Language): Record<string, unknown> | null
export function renderHomepageSeo(html: string, catalog: Catalog, origin: string, language?: Language): string
