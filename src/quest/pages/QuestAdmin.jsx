import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileText,
  HelpCircle,
  MapPin,
  MessageSquare,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sliders,
  Store,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { QuestProvider, useQuest } from '../context/QuestContext';
import {
  exportQuestJson,
  importQuestJson,
  resetQuestOverrides,
  saveQuestOverrides,
} from '../data/index';
import { SEASON_LABELS } from '../utils/questHelpers';

const ADMIN_TABS = [
  { id: 'stories', label: 'Történetek', icon: BookOpen },
  { id: 'locations', label: 'Helyszínek', icon: MapPin },
  { id: 'characters', label: 'Karakterek', icon: Users },
  { id: 'messages', label: 'Üzenetek', icon: MessageSquare },
  { id: 'evidence', label: 'Bizonyítékok', icon: FileText },
  { id: 'puzzles', label: 'Rejtvények', icon: HelpCircle },
  { id: 'businessStations', label: 'Vállalkozások', icon: Store },
  { id: 'seasonalChallenges', label: 'Szezonális', icon: Calendar },
  { id: 'difficultyLevels', label: 'Nehézség', icon: Sliders },
  { id: 'json', label: 'JSON / Mentés', icon: Database },
];

function getItemTitle(tabId, item) {
  if (!item) return '';
  return (
    item.title ||
    item.name ||
    item.label ||
    item.subject ||
    item.id ||
    'Névtelen elem'
  );
}

function getItemSubtitle(tabId, item) {
  if (!item) return '';
  switch (tabId) {
    case 'stories':
      return item.subtitle || `${item.steps?.length || 0} állomás`;
    case 'locations':
      return item.address || item.type || '';
    case 'characters':
      return item.role || item.trustState || '';
    case 'messages':
      return item.timestampLabel || item.branchId || '';
    case 'evidence':
      return `${item.category || ''} ${item.codeFragment ? `· Kód: ${item.codeFragment}` : ''}`.trim();
    case 'puzzles':
      return `${item.type || ''} · ${item.solutionDisplay || ''}`.trim();
    case 'businessStations':
      return item.typeLabel || `Szint ${item.level || ''}`;
    case 'seasonalChallenges':
      return `${SEASON_LABELS[item.season] || item.season} · ${item.monthsLabel || ''}`;
    case 'difficultyLevels':
      return item.subtitle || '';
    default:
      return '';
  }
}

function cloneItem(item) {
  return JSON.parse(JSON.stringify(item));
}

function QuestAdminInner() {
  const { questData, refreshQuestData } = useQuest();

  const [activeTab, setActiveTab] = useState('stories');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [jsonInput, setJsonInput] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const items = useMemo(() => {
    if (activeTab === 'json') return [];
    const list = questData[activeTab];
    return Array.isArray(list) ? list : [];
  }, [questData, activeTab]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = [
        item.id,
        item.title,
        item.name,
        item.label,
        item.subject,
        item.subtitle,
        item.address,
        item.role,
        item.category,
        item.season,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, searchQuery]);

  useEffect(() => {
    setSearchQuery('');
    setSelectedId(null);
    setDraft(null);
  }, [activeTab]);

  const handleSelectItem = (item) => {
    setSelectedId(item.id);
    setDraft(cloneItem(item));
    setFeedback(null);
  };

  const updateDraftField = (key, value) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSaveDraft = (e) => {
    e.preventDefault();
    if (!draft || activeTab === 'json') return;

    try {
      const currentArray = Array.isArray(questData[activeTab])
        ? questData[activeTab]
        : [];
      const updatedArray = currentArray.map((item) =>
        item.id === draft.id ? draft : item
      );

      if (activeTab === 'difficultyLevels') {
        const difficultyMap = Object.fromEntries(
          updatedArray.map((d) => [d.id, d])
        );
        saveQuestOverrides({ difficultyLevels: difficultyMap });
      } else {
        saveQuestOverrides({ [activeTab]: updatedArray });
      }

      refreshQuestData();
      setFeedback({
        type: 'success',
        text: `Elmentve a helyi tárolóba: ${getItemTitle(activeTab, draft)} (${draft.id}).`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Hiba történt a mentés közben.',
      });
    }
  };

  const handleDownloadJson = () => {
    try {
      const jsonStr = exportQuestJson();
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'koszeg-quest-data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setFeedback({
        type: 'success',
        text: 'A koszeg-quest-data.json exportálása és letöltése megtörtént.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Sikertelen JSON exportálás.',
      });
    }
  };

  const handleCopyJson = async () => {
    try {
      const jsonStr = exportQuestJson();
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(jsonStr);
      }
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
      setFeedback({
        type: 'success',
        text: 'A teljes Quest JSON adatstruktúra a vágólapra másolva.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'A vágólapra másolás nem sikerült.',
      });
    }
  };

  const handleLoadCurrentJson = () => {
    setJsonInput(exportQuestJson());
    setFeedback({
      type: 'success',
      text: 'Aktuális JSON betöltve a szerkesztő mezőbe.',
    });
  };

  const handleImportJson = () => {
    try {
      importQuestJson(jsonInput);
      refreshQuestData();
      setFeedback({
        type: 'success',
        text: 'JSON sikeresen importálva és alkalmazva a Quest adatbázisra.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Érvénytelen JSON import.',
      });
    }
  };

  const handleResetDefaults = () => {
    resetQuestOverrides();
    refreshQuestData();
    setResetConfirmOpen(false);
    setDraft(null);
    setSelectedId(null);
    setFeedback({
      type: 'success',
      text: 'Minden egyedi módosítás törölve, az alapértelmezett Kőszeg Quest adatok visszaállítva.',
    });
  };

  const acceptableAnswersText = useMemo(() => {
    if (!draft || !Array.isArray(draft.acceptableAnswers)) return '';
    return draft.acceptableAnswers.join(', ');
  }, [draft]);

  return (
    <div className="min-h-screen bg-surface-dark text-zinc-100 overflow-x-hidden pb-16">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-surface-dark/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/quest"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-gold-light" />
              <span>Vissza a Questhez</span>
            </Link>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep border border-gold/40 px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase text-gold-light">
                <Shield className="w-3 h-3" />
                KŐSZEG QUEST · ADMIN CMS
              </span>
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                Prototípus tartalomkezelő (localStorage felülírás)
              </p>
            </div>
          </div>
        </div>

        {/* 10 Scrollable Tabs */}
        <div className="max-w-5xl mx-auto px-4 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border whitespace-nowrap transition-colors shrink-0 ${
                    isActive
                      ? 'bg-brand border-gold/50 text-gold-light'
                      : 'bg-surface-card-dark border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs flex items-center justify-between gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-200'
                : 'bg-red-500/10 border-red-400/35 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="rounded-lg p-1 hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* TAB 10: JSON / MENTÉS */}
        {activeTab === 'json' && (
          <div className="space-y-4">
            <section className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-deep border border-gold/35 flex items-center justify-center text-gold-light">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white">JSON Exportálás</h1>
                  <p className="text-xs text-zinc-400">
                    Mentsd le vagy másold ki az aktuális Kőszeg Quest adatbázist.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 px-4 py-2.5 text-xs font-semibold text-gold-light transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Letöltés (koszeg-quest-data.json)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors"
                >
                  {copiedJson ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Vágólapra másolva</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Másolás vágólapra</span>
                    </>
                  )}
                </button>
              </div>
            </section>

            <section className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-deep border border-gold/35 flex items-center justify-center text-gold-light">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">JSON Importálás</h2>
                    <p className="text-xs text-zinc-400">
                      Illessz be egy teljes vagy részleges Quest JSON objektumot.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLoadCurrentJson}
                  className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs text-zinc-300"
                >
                  Jelenlegi JSON betöltése
                </button>
              </div>

              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={10}
                placeholder='{"stories": [...], "locations": [...]}'
                className="w-full rounded-xl bg-surface-dark border border-white/15 focus:border-gold/50 focus:outline-none p-3 text-xs font-mono text-zinc-200 placeholder:text-zinc-600"
              />

              <button
                type="button"
                onClick={handleImportJson}
                className="inline-flex items-center gap-2 rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 px-4 py-2.5 text-xs font-semibold text-gold-light transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Importálás</span>
              </button>
            </section>

            <section className="rounded-2xl bg-surface-card-dark border border-red-400/25 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <RotateCcw className="w-4 h-4 text-red-300" />
                <span>Alapértelmezett adatok visszaállítása</span>
              </div>
              <p className="text-xs text-zinc-400">
                Eltávolítja az admin felületen vagy JSON importtal mentett localStorage
                felülírásokat.
              </p>

              {!resetConfirmOpen ? (
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-400/30 px-4 py-2.5 text-xs font-semibold text-red-200 transition-colors"
                >
                  Alapértelmezett adatok visszaállítása
                </button>
              ) : (
                <div className="rounded-xl bg-red-500/10 border border-red-400/35 p-3 space-y-2.5">
                  <p className="text-xs font-semibold text-red-200">
                    Biztosan törlöd az összes egyedi CMS felülírást?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Igen, visszaállítás
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(false)}
                      className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-zinc-200"
                    >
                      Mégse
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ENTITY TABS 1-9 */}
        {activeTab !== 'json' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* List Column */}
            <section className="lg:col-span-5 rounded-2xl bg-surface-card-dark border border-white/10 p-3.5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Keresés ID, név vagy cím alapján..."
                  className="w-full rounded-xl bg-surface-dark border border-white/15 focus:border-gold/50 focus:outline-none pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500"
                />
              </div>

              <div className="space-y-2 max-h-[420px] lg:max-h-[620px] overflow-y-auto pr-0.5">
                {filteredItems.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      className={`w-full text-left rounded-xl p-3 border transition-colors ${
                        isSelected
                          ? 'bg-brand-deep border-gold/60'
                          : 'bg-surface-dark/70 border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-mono text-gold-light">
                          {item.id}
                        </span>
                        {item.isSimulated && (
                          <span className="rounded-full bg-gold/15 border border-gold/30 px-2 py-0.5 text-[10px] text-gold-light">
                            Szimulált
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white mt-1.5">
                        {getItemTitle(activeTab, item)}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {getItemSubtitle(activeTab, item)}
                      </p>
                    </button>
                  );
                })}

                {filteredItems.length === 0 && (
                  <p className="text-xs text-zinc-400 text-center py-6">
                    Nincs a keresésnek megfelelő elem.
                  </p>
                )}
              </div>
            </section>

            {/* Editor Column */}
            <section className="lg:col-span-7 rounded-2xl bg-surface-card-dark border border-white/10 p-4">
              {!draft ? (
                <div className="py-12 text-center space-y-2">
                  <Sliders className="w-8 h-8 text-gold-light mx-auto opacity-80" />
                  <p className="text-sm font-semibold text-white">
                    Válassz egy elemet a bal oldali listából
                  </p>
                  <p className="text-xs text-zinc-400">
                    A módosítások a Mentés gombra kattintva azonnal érvénybe lépnek a Quest
                    felületen.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSaveDraft} className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="rounded-full bg-brand-deep border border-gold/40 px-2.5 py-0.5 text-[10px] font-mono text-gold-light">
                        {draft.id}
                      </span>
                      <h2 className="text-sm font-bold text-white mt-1">
                        {getItemTitle(activeTab, draft)}
                      </h2>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand hover:bg-brand-deep border border-gold/45 px-3.5 py-2 text-xs font-semibold text-gold-light transition-colors shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Változások mentése</span>
                    </button>
                  </div>

                  {/* STORIES EDITOR */}
                  {activeTab === 'stories' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Cím"
                        value={draft.title || ''}
                        onChange={(v) => updateDraftField('title', v)}
                      />
                      <FieldInput
                        label="Alcím"
                        value={draft.subtitle || ''}
                        onChange={(v) => updateDraftField('subtitle', v)}
                      />
                      <FieldInput
                        label="Becsült idő (perc)"
                        type="number"
                        value={draft.estimatedMinutes ?? 55}
                        onChange={(v) => updateDraftField('estimatedMinutes', Number(v) || 0)}
                      />
                      <FieldTextarea
                        label="Nyitó üzenet (openingMessage)"
                        rows={3}
                        value={draft.openingMessage || ''}
                        onChange={(v) => updateDraftField('openingMessage', v)}
                      />
                      <FieldTextarea
                        label="Levéltáros bevezető (archivistIntro)"
                        rows={3}
                        value={draft.archivistIntro || ''}
                        onChange={(v) => updateDraftField('archivistIntro', v)}
                      />
                      <FieldTextarea
                        label="Átívelő kódex-nyom (metaClueReveal)"
                        rows={2}
                        value={draft.metaClueReveal || ''}
                        onChange={(v) => updateDraftField('metaClueReveal', v)}
                      />
                    </div>
                  )}

                  {/* LOCATIONS EDITOR */}
                  {activeTab === 'locations' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Helyszín neve"
                        value={draft.name || ''}
                        onChange={(v) => updateDraftField('name', v)}
                      />
                      <FieldInput
                        label="Cím"
                        value={draft.address || ''}
                        onChange={(v) => updateDraftField('address', v)}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Szélesség (lat)"
                          type="number"
                          step="0.000001"
                          value={draft.coords?.lat ?? ''}
                          onChange={(v) =>
                            updateDraftField('coords', {
                              ...(draft.coords || {}),
                              lat: Number(v),
                            })
                          }
                        />
                        <FieldInput
                          label="Hosszúság (lng)"
                          type="number"
                          step="0.000001"
                          value={draft.coords?.lng ?? ''}
                          onChange={(v) =>
                            updateDraftField('coords', {
                              ...(draft.coords || {}),
                              lng: Number(v),
                            })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Nyitvatartás"
                          value={draft.hours || ''}
                          onChange={(v) => updateDraftField('hours', v)}
                        />
                        <FieldInput
                          label="Környezet"
                          value={draft.environment || ''}
                          onChange={(v) => updateDraftField('environment', v)}
                        />
                      </div>
                      <FieldTextarea
                        label="Történelmi leírás (shortHistory)"
                        rows={4}
                        value={draft.shortHistory || ''}
                        onChange={(v) => updateDraftField('shortHistory', v)}
                      />
                      <FieldTextarea
                        label="Építészeti nyom (architecturalClue)"
                        rows={2}
                        value={draft.architecturalClue || ''}
                        onChange={(v) => updateDraftField('architecturalClue', v)}
                      />
                      <FieldTextarea
                        label="Alternatív hozzáférés (fallbackNote)"
                        rows={2}
                        value={draft.fallbackNote || ''}
                        onChange={(v) => updateDraftField('fallbackNote', v)}
                      />
                      <FieldCheckbox
                        label="Szimulált partnerhelyszín (isSimulated)"
                        checked={Boolean(draft.isSimulated)}
                        onChange={(c) => updateDraftField('isSimulated', c)}
                      />
                    </div>
                  )}

                  {/* CHARACTERS EDITOR */}
                  {activeTab === 'characters' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Név"
                        value={draft.name || ''}
                        onChange={(v) => updateDraftField('name', v)}
                      />
                      <FieldInput
                        label="Szerepkör"
                        value={draft.role || ''}
                        onChange={(v) => updateDraftField('role', v)}
                      />
                      <FieldInput
                        label="Bizalmi állapot (trustState)"
                        value={draft.trustState || ''}
                        onChange={(v) => updateDraftField('trustState', v)}
                      />
                      <FieldTextarea
                        label="Életrajz (bio)"
                        rows={3}
                        value={draft.bio || ''}
                        onChange={(v) => updateDraftField('bio', v)}
                      />
                      <FieldTextarea
                        label="Titkos motiváció (secretMotivation)"
                        rows={3}
                        value={draft.secretMotivation || ''}
                        onChange={(v) => updateDraftField('secretMotivation', v)}
                      />
                      <FieldCheckbox
                        label="Szimulált szereplő (isSimulated)"
                        checked={Boolean(draft.isSimulated)}
                        onChange={(c) => updateDraftField('isSimulated', c)}
                      />
                    </div>
                  )}

                  {/* MESSAGES EDITOR */}
                  {activeTab === 'messages' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Tárgy (subject)"
                        value={draft.subject || ''}
                        onChange={(v) => updateDraftField('subject', v)}
                      />
                      <FieldInput
                        label="Időbélyeg címke (timestampLabel)"
                        value={draft.timestampLabel || ''}
                        onChange={(v) => updateDraftField('timestampLabel', v)}
                      />
                      <FieldTextarea
                        label="Üzenet szövege (body)"
                        rows={4}
                        value={draft.body || ''}
                        onChange={(v) => updateDraftField('body', v)}
                      />
                      <FieldCheckbox
                        label="Féligazságot tartalmaz (isHalfTruth)"
                        checked={Boolean(draft.isHalfTruth)}
                        onChange={(c) => updateDraftField('isHalfTruth', c)}
                      />
                    </div>
                  )}

                  {/* EVIDENCE EDITOR */}
                  {activeTab === 'evidence' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Bizonyíték címe"
                        value={draft.title || ''}
                        onChange={(v) => updateDraftField('title', v)}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Kategória"
                          value={draft.category || ''}
                          onChange={(v) => updateDraftField('category', v)}
                        />
                        <FieldInput
                          label="Kódtöredék (codeFragment)"
                          value={draft.codeFragment || ''}
                          onChange={(v) => updateDraftField('codeFragment', v || null)}
                        />
                      </div>
                      <FieldTextarea
                        label="Összegzés (summary)"
                        rows={3}
                        value={draft.summary || ''}
                        onChange={(v) => updateDraftField('summary', v)}
                      />
                      <FieldTextarea
                        label="Dokumentum szövege (documentText)"
                        rows={3}
                        value={draft.documentText || ''}
                        onChange={(v) => updateDraftField('documentText', v)}
                      />
                      <FieldCheckbox
                        label="Téves nyom / Csalinyom (isRedHerring)"
                        checked={Boolean(draft.isRedHerring)}
                        onChange={(c) => updateDraftField('isRedHerring', c)}
                      />
                    </div>
                  )}

                  {/* PUZZLES EDITOR */}
                  {activeTab === 'puzzles' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Rejtvény címe"
                        value={draft.title || ''}
                        onChange={(v) => updateDraftField('title', v)}
                      />
                      <FieldTextarea
                        label="Történeti háttér (storyContext)"
                        rows={3}
                        value={draft.storyContext || ''}
                        onChange={(v) => updateDraftField('storyContext', v)}
                      />
                      <FieldTextarea
                        label="Kérdés / Feladat (prompt)"
                        rows={2}
                        value={draft.prompt || ''}
                        onChange={(v) => updateDraftField('prompt', v)}
                      />
                      <FieldInput
                        label="Elfogadott válaszok (vesszővel elválasztva)"
                        value={acceptableAnswersText}
                        onChange={(v) =>
                          updateDraftField(
                            'acceptableAnswers',
                            v
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          )
                        }
                      />
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-zinc-300">
                          Súgók (1–3)
                        </p>
                        {[0, 1, 2].map((idx) => (
                          <FieldInput
                            key={idx}
                            label={`${idx + 1}. súgó`}
                            value={draft.hints?.[idx] || ''}
                            onChange={(v) => {
                              const nextHints = [...(draft.hints || ['', '', ''])];
                              nextHints[idx] = v;
                              updateDraftField('hints', nextHints);
                            }}
                          />
                        ))}
                      </div>
                      <FieldInput
                        label="Megjelenített megoldás (solutionDisplay)"
                        value={draft.solutionDisplay || ''}
                        onChange={(v) => updateDraftField('solutionDisplay', v)}
                      />
                      <FieldTextarea
                        label="Magyarázat (explanation)"
                        rows={2}
                        value={draft.explanation || ''}
                        onChange={(v) => updateDraftField('explanation', v)}
                      />
                      <FieldTextarea
                        label="Téves nyom figyelmeztetés (falseClueNote)"
                        rows={2}
                        value={draft.falseClueNote || ''}
                        onChange={(v) => updateDraftField('falseClueNote', v)}
                      />
                      <FieldCheckbox
                        label="Átugrás engedélyezése (allowSkip)"
                        checked={Boolean(draft.allowSkip)}
                        onChange={(c) => updateDraftField('allowSkip', c)}
                      />
                    </div>
                  )}

                  {/* BUSINESS STATIONS EDITOR */}
                  {activeTab === 'businessStations' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Állomás neve"
                        value={draft.name || ''}
                        onChange={(v) => updateDraftField('name', v)}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Típus címke (typeLabel)"
                          value={draft.typeLabel || ''}
                          onChange={(v) => updateDraftField('typeLabel', v)}
                        />
                        <FieldInput
                          label="Szint (A / B / C)"
                          value={draft.level || ''}
                          onChange={(v) => updateDraftField('level', v)}
                        />
                      </div>
                      {draft.passphrase !== undefined && (
                        <FieldInput
                          label="Titkos jelszó (passphrase)"
                          value={draft.passphrase || ''}
                          onChange={(v) => updateDraftField('passphrase', v)}
                        />
                      )}
                      {draft.sealCode !== undefined && (
                        <FieldInput
                          label="Pecsétkód (sealCode)"
                          value={draft.sealCode || ''}
                          onChange={(v) => updateDraftField('sealCode', v)}
                        />
                      )}
                      {draft.bookReference !== undefined && (
                        <FieldInput
                          label="Könyvhivatkozás (bookReference)"
                          value={draft.bookReference || ''}
                          onChange={(v) => updateDraftField('bookReference', v)}
                        />
                      )}
                      {draft.qrPayload !== undefined && (
                        <FieldInput
                          label="QR adat (qrPayload)"
                          value={draft.qrPayload || ''}
                          onChange={(v) => updateDraftField('qrPayload', v)}
                        />
                      )}
                      <FieldTextarea
                        label="Instrukció (instruction)"
                        rows={3}
                        value={draft.instruction || ''}
                        onChange={(v) => updateDraftField('instruction', v)}
                      />
                      <FieldTextarea
                        label="Digitális alternatíva (digitalFallback)"
                        rows={2}
                        value={draft.digitalFallback || ''}
                        onChange={(v) => updateDraftField('digitalFallback', v)}
                      />
                      <div className="flex flex-wrap gap-4">
                        <FieldCheckbox
                          label="Szimulált tesztállomás (isSimulated)"
                          checked={Boolean(draft.isSimulated)}
                          onChange={(c) => updateDraftField('isSimulated', c)}
                        />
                        <FieldCheckbox
                          label="Vásárlás nem szükséges (noPurchaseRequired)"
                          checked={Boolean(draft.noPurchaseRequired)}
                          onChange={(c) => updateDraftField('noPurchaseRequired', c)}
                        />
                      </div>
                    </div>
                  )}

                  {/* SEASONAL CHALLENGES EDITOR */}
                  {activeTab === 'seasonalChallenges' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Kihívás címe"
                        value={draft.title || ''}
                        onChange={(v) => updateDraftField('title', v)}
                      />
                      <FieldInput
                        label="Hónapok (monthsLabel)"
                        value={draft.monthsLabel || ''}
                        onChange={(v) => updateDraftField('monthsLabel', v)}
                      />
                      <FieldTextarea
                        label="Összegzés (summary)"
                        rows={3}
                        value={draft.summary || ''}
                        onChange={(v) => updateDraftField('summary', v)}
                      />
                      <FieldTextarea
                        label="Digitális alternatíva (digitalAlternativeNote)"
                        rows={2}
                        value={draft.digitalAlternativeNote || ''}
                        onChange={(v) => updateDraftField('digitalAlternativeNote', v)}
                      />
                    </div>
                  )}

                  {/* DIFFICULTY LEVELS EDITOR */}
                  {activeTab === 'difficultyLevels' && (
                    <div className="space-y-3">
                      <FieldInput
                        label="Nehézség neve (label)"
                        value={draft.label || ''}
                        onChange={(v) => updateDraftField('label', v)}
                      />
                      <FieldInput
                        label="Alcím (subtitle)"
                        value={draft.subtitle || ''}
                        onChange={(v) => updateDraftField('subtitle', v)}
                      />
                      <FieldTextarea
                        label="Leírás (description)"
                        rows={3}
                        value={draft.description || ''}
                        onChange={(v) => updateDraftField('description', v)}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Súgó pontlevonás"
                          type="number"
                          value={draft.hintPenaltyPoints ?? 0}
                          onChange={(v) =>
                            updateDraftField('hintPenaltyPoints', Number(v) || 0)
                          }
                        />
                        <FieldInput
                          label="Időszorzó"
                          type="number"
                          step="0.05"
                          value={draft.estimatedTimeMultiplier ?? 1}
                          onChange={(v) =>
                            updateDraftField('estimatedTimeMultiplier', Number(v) || 1)
                          }
                        />
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <FieldCheckbox
                          label="Térképes zónajelölés (showMapTargetZone)"
                          checked={Boolean(draft.showMapTargetZone)}
                          onChange={(c) => updateDraftField('showMapTargetZone', c)}
                        />
                        <FieldCheckbox
                          label="Téves nyom figyelmeztetés (showDecoyWarnings)"
                          checked={Boolean(draft.showDecoyWarnings)}
                          onChange={(c) => updateDraftField('showDecoyWarnings', c)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/10 flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-brand hover:bg-brand-deep border border-gold/45 px-4 py-2.5 text-xs font-semibold text-gold-light transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Változások mentése</span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function FieldInput({ label, value, onChange, type = 'text', step }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-semibold text-zinc-300">{label}</span>
      <input
        type={type}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-surface-dark border border-white/15 focus:border-gold/50 focus:outline-none px-3 py-2 text-xs text-white"
      />
    </label>
  );
}

function FieldTextarea({ label, value, onChange, rows = 3 }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-semibold text-zinc-300">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-surface-dark border border-white/15 focus:border-gold/50 focus:outline-none px-3 py-2 text-xs text-white leading-relaxed"
      />
    </label>
  );
}

function FieldCheckbox({ label, checked, onChange }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded border-white/20 bg-surface-dark text-gold focus:ring-0"
      />
      <span className="text-xs text-zinc-200">{label}</span>
    </label>
  );
}

export default function QuestAdmin() {
  return (
    <QuestProvider>
      <QuestAdminInner />
    </QuestProvider>
  );
}
