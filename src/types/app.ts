// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Angebote {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    angebotsnummer?: string;
    angebotsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    kunde_auswahl?: string; // applookup -> URL zu 'Kunden' Record
    leistung_auswahl?: string; // applookup -> URL zu 'Leistungen' Record
    positionen_auswahl?: string; // applookup -> URL zu 'Angebotspositionen' Record
    gesamt_netto_betrag?: number;
    gesamt_umsatzsteuer_betrag?: number;
    gesamt_brutto_betrag?: number;
  };
}

export interface Angebotspositionen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    berater_auswahl?: string; // applookup -> URL zu 'Berater' Record
    aufwand_stunden?: number;
    position_beschreibung?: string;
    netto_betrag?: number;
    umsatzsteuer_betrag?: number;
    brutto_betrag?: number;
  };
}

export interface Berater {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    berater_vorname?: string;
    berater_nachname?: string;
    stundensatz?: number;
  };
}

export interface Kunden {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    firma?: string;
    kunde_vorname?: string;
    kunde_nachname?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    ort?: string;
    weitere_ansprechpartner?: string;
    bemerkungen?: string;
  };
}

export interface Leistungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    leistungsname?: string;
    leistungsbeschreibung?: string;
    geschaetzter_aufwand?: number;
    aufgliederung_aufwand?: string;
  };
}

export const APP_IDS = {
  ANGEBOTE: '69a1b56f8b710e9a528e6476',
  ANGEBOTSPOSITIONEN: '69a1b56f4a9f8f4f261329ab',
  BERATER: '69a1b5666862613ef47a6678',
  KUNDEN: '69a1b56d04e33f58d99af864',
  LEISTUNGEN: '69a1b56e88313cf5961c0833',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'angebote': {
    'angebotsnummer': 'string/text',
    'angebotsdatum': 'date/date',
    'kunde_auswahl': 'applookup/select',
    'leistung_auswahl': 'applookup/select',
    'positionen_auswahl': 'applookup/select',
    'gesamt_netto_betrag': 'number',
    'gesamt_umsatzsteuer_betrag': 'number',
    'gesamt_brutto_betrag': 'number',
  },
  'angebotspositionen': {
    'berater_auswahl': 'applookup/select',
    'aufwand_stunden': 'number',
    'position_beschreibung': 'string/textarea',
    'netto_betrag': 'number',
    'umsatzsteuer_betrag': 'number',
    'brutto_betrag': 'number',
  },
  'berater': {
    'berater_vorname': 'string/text',
    'berater_nachname': 'string/text',
    'stundensatz': 'number',
  },
  'kunden': {
    'firma': 'string/text',
    'kunde_vorname': 'string/text',
    'kunde_nachname': 'string/text',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'postleitzahl': 'string/text',
    'ort': 'string/text',
    'weitere_ansprechpartner': 'string/textarea',
    'bemerkungen': 'string/textarea',
  },
  'leistungen': {
    'leistungsname': 'string/text',
    'leistungsbeschreibung': 'string/textarea',
    'geschaetzter_aufwand': 'number',
    'aufgliederung_aufwand': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateAngebote = StripLookup<Angebote['fields']>;
export type CreateAngebotspositionen = StripLookup<Angebotspositionen['fields']>;
export type CreateBerater = StripLookup<Berater['fields']>;
export type CreateKunden = StripLookup<Kunden['fields']>;
export type CreateLeistungen = StripLookup<Leistungen['fields']>;