import type { Angebotspositionen, Berater } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface AngebotspositionenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Angebotspositionen | null;
  onEdit: (record: Angebotspositionen) => void;
  beraterList: Berater[];
}

export function AngebotspositionenViewDialog({ open, onClose, record, onEdit, beraterList }: AngebotspositionenViewDialogProps) {
  function getBeraterDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return beraterList.find(r => r.record_id === id)?.fields.berater_vorname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Angebotspositionen anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Berater</Label>
            <p className="text-sm">{getBeraterDisplayName(record.fields.berater_auswahl)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Aufwand (Stunden)</Label>
            <p className="text-sm">{record.fields.aufwand_stunden ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Beschreibung / Notiz</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.position_beschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nettobetrag (€)</Label>
            <p className="text-sm">{record.fields.netto_betrag ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Umsatzsteuer 19% (€)</Label>
            <p className="text-sm">{record.fields.umsatzsteuer_betrag ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bruttobetrag (€)</Label>
            <p className="text-sm">{record.fields.brutto_betrag ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}