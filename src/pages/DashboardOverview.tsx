import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichAngebote, enrichAngebotspositionen } from '@/lib/enrich';
import type { EnrichedAngebote, EnrichedAngebotspositionen } from '@/types/enriched';
import type { Angebote, Angebotspositionen, Kunden, Berater } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate, formatCurrency } from '@/lib/formatters';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, Pencil, Trash2, FileText, Users, Briefcase, Euro, ChevronRight, TrendingUp, Clock, Building2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AngeboteDialog } from '@/components/dialogs/AngeboteDialog';
import { AngebotspositionenDialog } from '@/components/dialogs/AngebotspositionenDialog';

export default function DashboardOverview() {
  const {
    angebote, angebotspositionen, berater, kunden, leistungen,
    angebotspositionenMap, beraterMap, kundenMap, leistungenMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedAngebote = enrichAngebote(angebote, { kundenMap, leistungenMap, angebotspositionenMap });
  const enrichedAngebotspositionen = enrichAngebotspositionen(angebotspositionen, { beraterMap });

  // State
  const [selectedKundeId, setSelectedKundeId] = useState<string | null>(null);
  const [selectedAngebot, setSelectedAngebot] = useState<EnrichedAngebote | null>(null);
  const [angebotDialogOpen, setAngebotDialogOpen] = useState(false);
  const [editAngebot, setEditAngebot] = useState<EnrichedAngebote | null>(null);
  const [deleteAngebotTarget, setDeleteAngebotTarget] = useState<string | null>(null);
  const [positionDialogOpen, setPositionDialogOpen] = useState(false);
  const [editPosition, setEditPosition] = useState<EnrichedAngebotspositionen | null>(null);
  const [deletePositionTarget, setDeletePositionTarget] = useState<string | null>(null);
  const [kundeSearch, setKundeSearch] = useState('');

  // Computed data
  const filteredKunden = useMemo(() => {
    if (!kundeSearch) return kunden;
    const q = kundeSearch.toLowerCase();
    return kunden.filter(k =>
      (k.fields.firma ?? '').toLowerCase().includes(q) ||
      (k.fields.kunde_vorname ?? '').toLowerCase().includes(q) ||
      (k.fields.kunde_nachname ?? '').toLowerCase().includes(q)
    );
  }, [kunden, kundeSearch]);

  const angeboteForSelectedKunde = useMemo(() => {
    if (!selectedKundeId) return enrichedAngebote;
    return enrichedAngebote.filter(a => {
      const id = extractRecordId(a.fields.kunde_auswahl);
      return id === selectedKundeId;
    });
  }, [enrichedAngebote, selectedKundeId]);

  const positionenForSelectedAngebot = useMemo(() => {
    if (!selectedAngebot) return [];
    const posId = extractRecordId(selectedAngebot.fields.positionen_auswahl);
    if (!posId) return [];
    return enrichedAngebotspositionen.filter(p => p.record_id === posId);
  }, [enrichedAngebotspositionen, selectedAngebot]);

  // KPI stats
  const totalVolume = angebote.reduce((sum, a) => sum + (a.fields.gesamt_brutto_betrag ?? 0), 0);
  const avgVolume = angebote.length > 0 ? totalVolume / angebote.length : 0;
  const totalStunden = angebotspositionen.reduce((sum, p) => sum + (p.fields.aufwand_stunden ?? 0), 0);

  // Handlers
  const handleDeleteAngebot = async () => {
    if (!deleteAngebotTarget) return;
    await LivingAppsService.deleteAngeboteEntry(deleteAngebotTarget);
    if (selectedAngebot?.record_id === deleteAngebotTarget) setSelectedAngebot(null);
    setDeleteAngebotTarget(null);
    fetchAll();
  };

  const handleDeletePosition = async () => {
    if (!deletePositionTarget) return;
    await LivingAppsService.deleteAngebotspositionenEntry(deletePositionTarget);
    setDeletePositionTarget(null);
    fetchAll();
  };

  const getKundeName = (k: Kunden) => {
    return [k.fields.firma, k.fields.kunde_vorname, k.fields.kunde_nachname].filter(Boolean).join(' ') || 'Unbekannt';
  };

  const getKundeInitials = (k: Kunden) => {
    const name = getKundeName(k);
    return name.slice(0, 2).toUpperCase();
  };

  const selectedKunde = kunden.find(k => k.record_id === selectedKundeId);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header + KPIs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Angebotserstellung</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {angebote.length} Angebote · {kunden.length} Kunden · {berater.length} Berater
          </p>
        </div>
        <Button
          onClick={() => { setEditAngebot(null); setAngebotDialogOpen(true); }}
          className="shrink-0 w-full sm:w-auto"
        >
          <Plus size={16} className="shrink-0 mr-1.5" />
          Neues Angebot
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Angebote gesamt"
          value={String(angebote.length)}
          description="alle Angebote"
          icon={<FileText size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Gesamtvolumen"
          value={formatCurrency(totalVolume)}
          description="brutto"
          icon={<Euro size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Ø Angebotswert"
          value={formatCurrency(avgVolume)}
          description="pro Angebot"
          icon={<TrendingUp size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Berateraufwand"
          value={`${totalStunden} h`}
          description="gesamt"
          icon={<Clock size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main workspace: 3-column master-detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[500px]">

        {/* Column 1: Kunden */}
        <div className="lg:col-span-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Users size={15} className="text-muted-foreground shrink-0" />
              <span className="text-sm font-semibold text-foreground">Kunden</span>
              <Badge variant="secondary" className="text-xs">{kunden.length}</Badge>
            </div>
          </div>

          {/* Search */}
          <input
            type="text"
            placeholder="Kunden suchen…"
            value={kundeSearch}
            onChange={e => setKundeSearch(e.target.value)}
            className="w-full px-3 py-1.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          />

          {/* "Alle Kunden" option */}
          <button
            onClick={() => setSelectedKundeId(null)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors text-left ${
              selectedKundeId === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/40 hover:bg-muted text-foreground'
            }`}
          >
            <Building2 size={14} className="shrink-0" />
            <span className="truncate font-medium">Alle Kunden</span>
            <span className="ml-auto text-xs opacity-70">{enrichedAngebote.length}</span>
          </button>

          {/* Kunden list */}
          <div className="flex flex-col gap-1 overflow-y-auto max-h-[400px] lg:max-h-[500px]">
            {filteredKunden.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground">Keine Kunden gefunden</div>
            )}
            {filteredKunden.map(kunde => {
              const angeboteCount = enrichedAngebote.filter(a => extractRecordId(a.fields.kunde_auswahl) === kunde.record_id).length;
              const isSelected = selectedKundeId === kunde.record_id;
              return (
                <button
                  key={kunde.record_id}
                  onClick={() => { setSelectedKundeId(kunde.record_id); setSelectedAngebot(null); }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors text-left min-w-0 ${
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card border border-border hover:border-primary/40 hover:bg-accent/30 text-foreground'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-primary/10 text-primary'
                  }`}>
                    {getKundeInitials(kunde)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{getKundeName(kunde)}</div>
                    {kunde.fields.ort && (
                      <div className={`text-xs truncate ${isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        {kunde.fields.ort}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`text-xs ${isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{angeboteCount}</span>
                    <ChevronRight size={12} className={isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground'} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Angebote */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <FileText size={15} className="text-muted-foreground shrink-0" />
              <span className="text-sm font-semibold text-foreground">
                {selectedKunde ? `Angebote – ${getKundeName(selectedKunde)}` : 'Alle Angebote'}
              </span>
              <Badge variant="secondary" className="text-xs">{angeboteForSelectedKunde.length}</Badge>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => { setEditAngebot(null); setAngebotDialogOpen(true); }}
              className="h-7 px-2 text-xs shrink-0"
            >
              <Plus size={13} className="shrink-0" />
            </Button>
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[480px] lg:max-h-[560px]">
            {angeboteForSelectedKunde.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                  <FileText size={22} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Keine Angebote</p>
                  <p className="text-xs text-muted-foreground mt-1">Erstelle das erste Angebot</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setEditAngebot(null); setAngebotDialogOpen(true); }}>
                  <Plus size={14} className="mr-1" /> Neues Angebot
                </Button>
              </div>
            )}
            {angeboteForSelectedKunde.map(angebot => {
              const isSelected = selectedAngebot?.record_id === angebot.record_id;
              return (
                <button
                  key={angebot.record_id}
                  onClick={() => setSelectedAngebot(isSelected ? null : angebot)}
                  className={`group flex flex-col gap-1.5 p-3 rounded-xl border text-left transition-all min-w-0 overflow-hidden ${
                    isSelected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                      : 'border-border bg-card hover:border-primary/40 hover:bg-accent/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-semibold text-foreground truncate">
                          {angebot.fields.angebotsnummer || `Angebot #${angebot.record_id.slice(-4)}`}
                        </span>
                      </div>
                      {angebot.kunde_auswahlName && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{angebot.kunde_auswahlName}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={e => { e.stopPropagation(); setEditAngebot(angebot); setAngebotDialogOpen(true); }}
                        className="p-1 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); setDeleteAngebotTarget(angebot.record_id); }}
                        className="p-1 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      {angebot.fields.angebotsdatum && (
                        <span className="text-xs text-muted-foreground">{formatDate(angebot.fields.angebotsdatum)}</span>
                      )}
                      {angebot.leistung_auswahlName && (
                        <Badge variant="secondary" className="text-xs truncate max-w-[120px]">{angebot.leistung_auswahlName}</Badge>
                      )}
                    </div>
                    {angebot.fields.gesamt_brutto_betrag != null && (
                      <span className="text-sm font-bold text-primary shrink-0">
                        {formatCurrency(angebot.fields.gesamt_brutto_betrag)}
                      </span>
                    )}
                  </div>

                  {(angebot.fields.gesamt_netto_betrag != null) && (
                    <div className="flex items-center gap-3 text-xs text-muted-foreground border-t border-border/50 pt-1.5 mt-0.5">
                      <span>Netto: {formatCurrency(angebot.fields.gesamt_netto_betrag)}</span>
                      {angebot.fields.gesamt_umsatzsteuer_betrag != null && (
                        <span>USt: {formatCurrency(angebot.fields.gesamt_umsatzsteuer_betrag)}</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Detail / Positionen */}
        <div className="lg:col-span-5 flex flex-col gap-2">
          {selectedAngebot ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Briefcase size={15} className="text-muted-foreground shrink-0" />
                  <span className="text-sm font-semibold text-foreground truncate">
                    {selectedAngebot.fields.angebotsnummer || 'Angebot Details'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-xs"
                    onClick={() => { setEditPosition(null); setPositionDialogOpen(true); }}
                  >
                    <Plus size={13} className="mr-1" />
                    Position
                  </Button>
                  <button
                    onClick={() => setSelectedAngebot(null)}
                    className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Angebot Summary Card */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground">
                      {selectedAngebot.fields.angebotsnummer || '–'}
                    </h3>
                    {selectedAngebot.kunde_auswahlName && (
                      <div className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Building2 size={12} className="shrink-0" />
                        <span className="truncate">{selectedAngebot.kunde_auswahlName}</span>
                      </div>
                    )}
                    {selectedAngebot.leistung_auswahlName && (
                      <div className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Briefcase size={12} className="shrink-0" />
                        <span className="truncate">{selectedAngebot.leistung_auswahlName}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <Button size="sm" variant="outline" className="h-7 px-2" onClick={() => { setEditAngebot(selectedAngebot); setAngebotDialogOpen(true); }}>
                      <Pencil size={12} />
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteAngebotTarget(selectedAngebot.record_id)}>
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-muted/50 rounded-lg p-2.5 text-center">
                    <div className="text-xs text-muted-foreground">Netto</div>
                    <div className="text-sm font-semibold text-foreground mt-0.5">{formatCurrency(selectedAngebot.fields.gesamt_netto_betrag)}</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-2.5 text-center">
                    <div className="text-xs text-muted-foreground">USt 19%</div>
                    <div className="text-sm font-semibold text-foreground mt-0.5">{formatCurrency(selectedAngebot.fields.gesamt_umsatzsteuer_betrag)}</div>
                  </div>
                  <div className="bg-primary/10 rounded-lg p-2.5 text-center">
                    <div className="text-xs text-muted-foreground">Brutto</div>
                    <div className="text-sm font-bold text-primary mt-0.5">{formatCurrency(selectedAngebot.fields.gesamt_brutto_betrag)}</div>
                  </div>
                </div>

                {selectedAngebot.fields.angebotsdatum && (
                  <div className="text-xs text-muted-foreground">
                    Datum: {formatDate(selectedAngebot.fields.angebotsdatum)}
                  </div>
                )}
              </div>

              {/* Positionen */}
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Berateraufwand (Position)</span>
                <Badge variant="secondary" className="text-xs">{positionenForSelectedAngebot.length}</Badge>
              </div>

              <div className="flex flex-col gap-2 overflow-y-auto max-h-[280px]">
                {positionenForSelectedAngebot.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-10 gap-2 text-center border border-dashed border-border rounded-xl">
                    <Briefcase size={24} className="text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Keine Positionen</p>
                    <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => { setEditPosition(null); setPositionDialogOpen(true); }}>
                      <Plus size={12} className="mr-1" /> Position hinzufügen
                    </Button>
                  </div>
                )}
                {positionenForSelectedAngebot.map(pos => (
                  <div key={pos.record_id} className="group flex items-start gap-3 p-3 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors overflow-hidden">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {pos.berater_auswahlName && (
                          <span className="text-sm font-medium text-foreground truncate">{pos.berater_auswahlName}</span>
                        )}
                        {pos.fields.aufwand_stunden != null && (
                          <Badge variant="outline" className="text-xs shrink-0">{pos.fields.aufwand_stunden} h</Badge>
                        )}
                      </div>
                      {pos.fields.position_beschreibung && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{pos.fields.position_beschreibung}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                        {pos.fields.netto_betrag != null && <span>Netto: {formatCurrency(pos.fields.netto_betrag)}</span>}
                        {pos.fields.brutto_betrag != null && <span className="font-medium text-foreground">Brutto: {formatCurrency(pos.fields.brutto_betrag)}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditPosition(pos); setPositionDialogOpen(true); }}
                        className="p-1 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeletePositionTarget(pos.record_id)}
                        className="p-1 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-4 border border-dashed border-border rounded-2xl bg-muted/20 text-center p-8">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                <FileText size={26} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Kein Angebot ausgewählt</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                  Wähle ein Angebot aus der Liste, um die Details und Positionen zu sehen.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Berater Overview */}
      {berater.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Users size={15} className="text-muted-foreground shrink-0" />
            <span className="text-sm font-semibold text-foreground">Berater</span>
            <Badge variant="secondary" className="text-xs">{berater.length}</Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {berater.map(b => {
              const posCount = angebotspositionen.filter(p => extractRecordId(p.fields.berater_auswahl) === b.record_id).length;
              const totalH = angebotspositionen
                .filter(p => extractRecordId(p.fields.berater_auswahl) === b.record_id)
                .reduce((sum, p) => sum + (p.fields.aufwand_stunden ?? 0), 0);
              return (
                <div key={b.record_id} className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-card overflow-hidden">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {((b.fields.berater_vorname ?? '').slice(0, 1) + (b.fields.berater_nachname ?? '').slice(0, 1)).toUpperCase() || 'B'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground truncate">
                      {[b.fields.berater_vorname, b.fields.berater_nachname].filter(Boolean).join(' ') || '–'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {posCount} Pos. · {totalH} h
                      {b.fields.stundensatz != null && ` · ${formatCurrency(b.fields.stundensatz)}/h`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dialogs */}
      <AngeboteDialog
        open={angebotDialogOpen}
        onClose={() => { setAngebotDialogOpen(false); setEditAngebot(null); }}
        onSubmit={async (fields) => {
          if (editAngebot) {
            await LivingAppsService.updateAngeboteEntry(editAngebot.record_id, fields);
          } else {
            await LivingAppsService.createAngeboteEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editAngebot?.fields}
        kundenList={kunden}
        leistungenList={leistungen}
        angebotspositionenList={angebotspositionen}
        enablePhotoScan={AI_PHOTO_SCAN['Angebote']}
      />

      <AngebotspositionenDialog
        open={positionDialogOpen}
        onClose={() => { setPositionDialogOpen(false); setEditPosition(null); }}
        onSubmit={async (fields) => {
          if (editPosition) {
            await LivingAppsService.updateAngebotspositionenEntry(editPosition.record_id, fields);
          } else {
            await LivingAppsService.createAngebotspositionenEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editPosition?.fields}
        beraterList={berater}
        enablePhotoScan={AI_PHOTO_SCAN['Angebotspositionen']}
      />

      <ConfirmDialog
        open={!!deleteAngebotTarget}
        title="Angebot löschen"
        description="Möchtest du dieses Angebot wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleDeleteAngebot}
        onClose={() => setDeleteAngebotTarget(null)}
      />

      <ConfirmDialog
        open={!!deletePositionTarget}
        title="Position löschen"
        description="Möchtest du diese Position wirklich löschen?"
        onConfirm={handleDeletePosition}
        onClose={() => setDeletePositionTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
