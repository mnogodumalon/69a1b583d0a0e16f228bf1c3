import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Angebote, Angebotspositionen, Berater, Kunden, Leistungen } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [angebote, setAngebote] = useState<Angebote[]>([]);
  const [angebotspositionen, setAngebotspositionen] = useState<Angebotspositionen[]>([]);
  const [berater, setBerater] = useState<Berater[]>([]);
  const [kunden, setKunden] = useState<Kunden[]>([]);
  const [leistungen, setLeistungen] = useState<Leistungen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [angeboteData, angebotspositionenData, beraterData, kundenData, leistungenData] = await Promise.all([
        LivingAppsService.getAngebote(),
        LivingAppsService.getAngebotspositionen(),
        LivingAppsService.getBerater(),
        LivingAppsService.getKunden(),
        LivingAppsService.getLeistungen(),
      ]);
      setAngebote(angeboteData);
      setAngebotspositionen(angebotspositionenData);
      setBerater(beraterData);
      setKunden(kundenData);
      setLeistungen(leistungenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const angebotspositionenMap = useMemo(() => {
    const m = new Map<string, Angebotspositionen>();
    angebotspositionen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [angebotspositionen]);

  const beraterMap = useMemo(() => {
    const m = new Map<string, Berater>();
    berater.forEach(r => m.set(r.record_id, r));
    return m;
  }, [berater]);

  const kundenMap = useMemo(() => {
    const m = new Map<string, Kunden>();
    kunden.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kunden]);

  const leistungenMap = useMemo(() => {
    const m = new Map<string, Leistungen>();
    leistungen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [leistungen]);

  return { angebote, setAngebote, angebotspositionen, setAngebotspositionen, berater, setBerater, kunden, setKunden, leistungen, setLeistungen, loading, error, fetchAll, angebotspositionenMap, beraterMap, kundenMap, leistungenMap };
}