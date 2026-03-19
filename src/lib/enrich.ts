import type { EnrichedAngebote, EnrichedAngebotspositionen } from '@/types/enriched';
import type { Angebote, Angebotspositionen, Berater, Kunden, Leistungen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface AngeboteMaps {
  kundenMap: Map<string, Kunden>;
  leistungenMap: Map<string, Leistungen>;
  angebotspositionenMap: Map<string, Angebotspositionen>;
}

export function enrichAngebote(
  angebote: Angebote[],
  maps: AngeboteMaps
): EnrichedAngebote[] {
  return angebote.map(r => ({
    ...r,
    kunde_auswahlName: resolveDisplay(r.fields.kunde_auswahl, maps.kundenMap, 'firma'),
    leistung_auswahlName: resolveDisplay(r.fields.leistung_auswahl, maps.leistungenMap, 'leistungsname'),
    positionen_auswahlName: resolveDisplay(r.fields.positionen_auswahl, maps.angebotspositionenMap, 'position_beschreibung'),
  }));
}

interface AngebotspositionenMaps {
  beraterMap: Map<string, Berater>;
}

export function enrichAngebotspositionen(
  angebotspositionen: Angebotspositionen[],
  maps: AngebotspositionenMaps
): EnrichedAngebotspositionen[] {
  return angebotspositionen.map(r => ({
    ...r,
    berater_auswahlName: resolveDisplay(r.fields.berater_auswahl, maps.beraterMap, 'berater_vorname'),
  }));
}
