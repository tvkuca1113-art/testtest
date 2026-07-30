import type { ConfirmationKey } from './site'

export type FaqItem = {
  q: string
  a: string
}

export type LabeledItem = {
  label: string
  text: string
}

export type SeoMeta = {
  /** Suchintention in einem Satz — Grundlage für Titel und Struktur. */
  intent: string
  /** Fokus-Suchbegriff. */
  focus: string
  /** Unterstützende Begriffe (kein Keyword-Stuffing im Text). */
  supporting: readonly string[]
  /** SEO-Title, max. ~60 Zeichen sichtbar. */
  title: string
  /** Meta-Description, 140–165 Zeichen. */
  description: string
  /** Open-Graph-Titel, falls abweichend. */
  ogTitle?: string
  ogDescription?: string
  /** Indexierungsentscheidung. */
  index: boolean
}

export type Hub = 'unternehmen' | 'privatpersonen' | 'internationales-steuerrecht'

export type ServicePage = {
  /** Pfad ohne führenden Slash, z. B. 'unternehmen/finanzbuchhaltung'. */
  slug: string
  hub: Hub | null
  /** Kurzlabel für Navigation, Breadcrumbs und Querverweise. */
  navLabel: string
  eyebrow: string
  /** H1. Zeilenumbrüche mit \n für die redaktionelle Satzführung. */
  h1: string
  lead: string
  seo: SeoMeta

  /** Konkrete Ausgangslage — steht bewusst vor jeder Leistungsdefinition. */
  situation: {
    heading: string
    body: string[]
  }
  forWhom: {
    heading: string
    intro?: string
    items: string[]
  }
  scope: {
    heading: string
    intro?: string
    items: LabeledItem[]
  }
  needed?: {
    heading: string
    intro?: string
    items: string[]
  }
  process?: {
    heading: string
    intro?: string
    steps: LabeledItem[]
  }
  decisions?: {
    heading: string
    intro?: string
    items: string[]
  }
  /** Grenzen der Leistung. Schafft Vertrauen und verhindert Fehlerwartungen. */
  boundaries?: {
    heading: string
    body: string[]
  }
  faq: FaqItem[]
  /** Slugs verwandter Seiten. */
  related: string[]
  cta: {
    heading: string
    body: string
  }
  /** Seite wird erst nach dieser Bestätigung indexiert und verlinkt. */
  requires?: ConfirmationKey
}

export type HubPage = {
  slug: Hub
  navLabel: string
  eyebrow: string
  h1: string
  lead: string
  seo: SeoMeta
  intro: string[]
  /** Reihenfolge der Unterseiten auf der Hub-Seite. */
  order: string[]
  closing: {
    heading: string
    body: string
  }
}

export type Article = {
  slug: string
  format: 'steuerklar' | 'porezna-kafa'
  language: 'de' | 'bs'
  title: string
  /** Kurze Situationsbeschreibung — erste Sektion jedes Beitrags. */
  summary: string
  seo: SeoMeta
  /** ISO-Datum der Veröffentlichung. */
  published: string
  /** ISO-Datum der letzten fachlichen Prüfung. */
  reviewed: string
  author: string
  /** Wer ist betroffen. */
  affected: string[]
  /** Warum es zählt. */
  relevance: string[]
  /** Was geprüft werden sollte. */
  checks: string[]
  /** Verwandte Leistung (Slug). */
  relatedService: string
  requires?: ConfirmationKey
}
