import type { Leistungen } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface LeistungenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Leistungen | null;
  onEdit: (record: Leistungen) => void;
}

export function LeistungenViewDialog({ open, onClose, record, onEdit }: LeistungenViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Leistungen anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Leistung</Label>
            <p className="text-sm">{record.fields.leistungsname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Beschreibung</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.leistungsbeschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Geschätzter Aufwand (Stunden)</Label>
            <p className="text-sm">{record.fields.geschaetzter_aufwand ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Aufgliederung des Aufwands</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.aufgliederung_aufwand ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}