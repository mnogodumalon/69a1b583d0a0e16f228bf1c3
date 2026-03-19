import type { Angebote, Kunden, Leistungen, Angebotspositionen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface AngeboteViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Angebote | null;
  onEdit: (record: Angebote) => void;
  kundenList: Kunden[];
  leistungenList: Leistungen[];
  angebotspositionenList: Angebotspositionen[];
}

export function AngeboteViewDialog({ open, onClose, record, onEdit, kundenList, leistungenList, angebotspositionenList }: AngeboteViewDialogProps) {
  function getKundenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return kundenList.find(r => r.record_id === id)?.fields.firma ?? '—';
  }

  function getLeistungenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return leistungenList.find(r => r.record_id === id)?.fields.leistungsname ?? '—';
  }

  function getAngebotspositionenDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return angebotspositionenList.find(r => r.record_id === id)?.fields.position_beschreibung ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Angebote anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Angebotsnummer</Label>
            <p className="text-sm">{record.fields.angebotsnummer ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Angebotsdatum</Label>
            <p className="text-sm">{formatDate(record.fields.angebotsdatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Kunde</Label>
            <p className="text-sm">{getKundenDisplayName(record.fields.kunde_auswahl)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Leistung</Label>
            <p className="text-sm">{getLeistungenDisplayName(record.fields.leistung_auswahl)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Berateraufwand (Position)</Label>
            <p className="text-sm">{getAngebotspositionenDisplayName(record.fields.positionen_auswahl)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gesamtnettobetrag (€)</Label>
            <p className="text-sm">{record.fields.gesamt_netto_betrag ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gesamtumsatzsteuer 19% (€)</Label>
            <p className="text-sm">{record.fields.gesamt_umsatzsteuer_betrag ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gesamtbruttobetrag (€)</Label>
            <p className="text-sm">{record.fields.gesamt_brutto_betrag ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}