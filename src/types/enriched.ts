import type { Angebote, Angebotspositionen } from './app';

export type EnrichedAngebote = Angebote & {
  kunde_auswahlName: string;
  leistung_auswahlName: string;
  positionen_auswahlName: string;
};

export type EnrichedAngebotspositionen = Angebotspositionen & {
  berater_auswahlName: string;
};
