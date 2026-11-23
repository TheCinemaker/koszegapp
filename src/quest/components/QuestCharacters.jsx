import React, { useMemo, useState } from 'react';
import {
  Users,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Store,
  GitBranch,
  User,
  CheckCircle2,
} from 'lucide-react';

const TRUST_STYLES = {
  megbízható: {
    label: 'Megbízható',
    className: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
  },
  óvatos: {
    label: 'Óvatos',
    className: 'bg-amber-950/70 border-amber-500/40 text-amber-300',
  },
  rejtőzködő: {
    label: 'Rejtőzködő',
    className: 'bg-rose-950/70 border-rose-500/40 text-rose-300',
  },
  semleges: {
    label: 'Semleges',
    className: 'bg-brand/80 border-brand-light/35 text-brand-light',
  },
};

const BRANCH_LABELS = {
  military: 'Katonai szál',
  merchant: 'Kereskedői szál',
  confession: 'Egyházi szál',
};

export default function QuestCharacters({
  characters = [],
  metCharacterIds = [],
  completedRuns = [],
}) {
  const [failedPortraits, setFailedPortraits] = useState({});

  const metSet = useMemo(
    () => new Set(Array.isArray(metCharacterIds) ? metCharacterIds : []),
    [metCharacterIds]
  );

  const hasCompletedRun = Array.isArray(completedRuns) && completedRuns.length > 0;

  const metCount = useMemo(
    () => characters.filter((c) => c?.id && metSet.has(c.id)).length,
    [characters, metSet]
  );

  return (
    <div className="w-full space-y-4 overflow-x-hidden">
      {/* Directory Header */}
      <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-brand border border-gold/35 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-gold-light" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white truncate">
              Szereplők és Tanúk
            </h2>
            <p className="text-xs text-zinc-400">
              Megismert kapcsolatok: {metCount} / {characters.length}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-dark border border-gold/30 text-xs font-semibold text-gold-light">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{hasCompletedRun ? 'Teljes háttérakták feloldva' : 'Személyi dossziék'}</span>
        </span>
      </div>

      {/* Character Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {characters.map((char) => {
          if (!char?.id) return null;

          const isMet = metSet.has(char.id);
          const isSecretUnlocked = isMet || hasCompletedRun;
          const trustMeta = TRUST_STYLES[char.trustState] || {
            label: char.trustState || 'Ismeretlen',
            className: 'bg-zinc-900 border-white/15 text-zinc-300',
          };

          return (
            <article
              key={char.id}
              className="rounded-2xl bg-surface-card-dark border border-white/10 hover:border-gold/35 transition-colors p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                {/* Portrait & Identity */}
                <div className="flex items-start gap-3.5">
                  {char.portrait && !failedPortraits[char.id] ? (
                    <img
                      src={char.portrait}
                      alt={char.name}
                      onError={() =>
                        setFailedPortraits((prev) => ({
                          ...prev,
                          [char.id]: true,
                        }))
                      }
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover object-top border border-gold/35 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-brand/70 border border-gold/35 flex items-center justify-center shrink-0">
                      <User className="w-8 h-8 text-gold-light" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${trustMeta.className}`}
                      >
                        {char.trustState === 'rejtőzködő' ? (
                          <EyeOff className="w-3 h-3" />
                        ) : (
                          <Eye className="w-3 h-3" />
                        )}
                        <span>{trustMeta.label}</span>
                      </span>

                      {char.isSimulated && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                          <Store className="w-3 h-3" />
                          <span>Szimulált partner</span>
                        </span>
                      )}

                      {isMet && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Megismerve</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white leading-snug break-words">
                      {char.name}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-snug break-words">
                      {char.role}
                    </p>
                  </div>
                </div>

                {/* Appears in Branches */}
                {Array.isArray(char.appearsInBranches) &&
                  char.appearsInBranches.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 mr-1">
                        <GitBranch className="w-3.5 h-3.5 text-gold-light" />
                        <span>Szálak:</span>
                      </span>
                      {char.appearsInBranches.map((branchId) => (
                        <span
                          key={branchId}
                          className="px-2.5 py-0.5 rounded-lg bg-surface-dark border border-white/10 text-[11px] font-medium text-zinc-300"
                        >
                          {BRANCH_LABELS[branchId] || branchId}
                        </span>
                      ))}
                    </div>
                  )}

                {/* Bio */}
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed break-words">
                  {char.bio}
                </p>
              </div>

              {/* Secret Motivation (Locked / Unlocked) */}
              {isSecretUnlocked ? (
                <div className="rounded-xl bg-gold/10 border border-gold/35 p-3.5 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold-light flex items-center gap-1.5">
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Titkos indíték feltárva</span>
                  </p>
                  <p className="text-xs text-zinc-100 leading-relaxed break-words">
                    {char.secretMotivation}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-surface-dark border border-white/10 p-3.5 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Titkos indíték (Lezárva)
                    </p>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Találkozz ezzel a szereplővel egy nyomozói szálon vagy fejezz be egy küldetést a háttérakta feloldásához.
                    </p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
