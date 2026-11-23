import React, { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare,
  Send,
  AlertTriangle,
  Clock,
  CheckCircle2,
  User,
  Store,
  FilePlus2,
  ShieldAlert,
} from 'lucide-react';

export default function QuestMessages({
  messages = [],
  characters = [],
  activeRun = null,
  repliedMessageIds = {},
  unreadMessageIds = [],
  difficultyId = 'nyomozo',
  onReply,
  onMarkRead,
}) {
  const [failedPortraits, setFailedPortraits] = useState({});

  // Clear unread dock badge cleanly on mount and when unread messages arrive while viewing comms
  useEffect(() => {
    if (
      typeof onMarkRead === 'function' &&
      Array.isArray(unreadMessageIds) &&
      unreadMessageIds.length > 0
    ) {
      onMarkRead();
    }
  }, [unreadMessageIds, onMarkRead]);

  const characterMap = useMemo(() => {
    const map = new Map();
    for (const char of characters) {
      if (char?.id) map.set(char.id, char);
    }
    return map;
  }, [characters]);

  const activeBranchId = activeRun?.branchId || activeRun?.storyId || null;
  const maxStepTrigger = activeRun ? (activeRun.currentStepIndex ?? 0) + 1 : 0;
  const effectiveDifficulty = activeRun?.difficultyId || difficultyId || 'nyomozo';

  const visibleMessages = useMemo(() => {
    const filtered = messages.filter((msg) => {
      if (!msg?.id) return false;

      // Always keep already-replied messages from current or completed runs visible
      if (repliedMessageIds && repliedMessageIds[msg.id]) {
        return true;
      }

      const branchMatches =
        msg.branchId === 'all' ||
        (activeBranchId && msg.branchId === activeBranchId);

      if (!branchMatches) return false;

      const triggerVal = Number(msg.stepTrigger ?? 0);
      return triggerVal <= maxStepTrigger;
    });

    return [...filtered].sort((a, b) => {
      const aReplied = Boolean(repliedMessageIds?.[a.id]);
      const bReplied = Boolean(repliedMessageIds?.[b.id]);
      if (aReplied !== bReplied) {
        return aReplied ? 1 : -1;
      }
      return Number(a.stepTrigger ?? 0) - Number(b.stepTrigger ?? 0);
    });
  }, [messages, repliedMessageIds, activeBranchId, maxStepTrigger]);

  const pendingReplyCount = useMemo(
    () =>
      visibleMessages.filter((msg) => !repliedMessageIds?.[msg.id]).length,
    [visibleMessages, repliedMessageIds]
  );

  const handleSelectReply = (msgId, option) => {
    if (typeof onReply !== 'function' || !option) return;
    onReply(msgId, {
      ...option,
      text: option.label ?? option.text ?? '',
      botFollowup: option.replyText ?? option.botFollowup ?? '',
    });
  };

  return (
    <div className="w-full space-y-4 overflow-x-hidden">
      {/* Comms Header */}
      <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-brand border border-gold/35 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 text-gold-light" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-white truncate">
              Levéltári Üzenőfal
            </h2>
            <p className="text-xs text-zinc-400">
              {visibleMessages.length} beérkezett távirat ·{' '}
              {pendingReplyCount > 0
                ? `${pendingReplyCount} válaszra vár`
                : 'Minden üzenet megválaszolva'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-dark border border-gold/30 text-xs font-semibold text-gold-light">
          <Clock className="w-3.5 h-3.5" />
          <span>Titkosított csatorna</span>
        </span>
      </div>

      {/* Messages Thread */}
      {visibleMessages.length > 0 ? (
        <div className="space-y-4">
          {visibleMessages.map((msg) => {
            const sender = characterMap.get(msg.characterId) || {
              id: msg.characterId,
              name: 'Ismeretlen feladó',
              role: 'Kőszegi kapcsolattartó',
              portrait: '',
              isSimulated: false,
            };

            const savedReply = repliedMessageIds?.[msg.id] || null;
            const matchedReplyOption = savedReply
              ? msg.replyOptions?.find(
                  (opt) =>
                    opt.id === savedReply.replyId ||
                    opt.id === savedReply
                ) || null
              : null;

            const playerReplyBubbleText =
              matchedReplyOption?.label ||
              savedReply?.replyText ||
              'Válasz elküldve.';

            const characterFollowupText =
              matchedReplyOption?.replyText ||
              savedReply?.botFollowup ||
              '';

            const unlockedEvidenceId = matchedReplyOption?.unlocksEvidenceId || null;

            return (
              <article
                key={msg.id}
                className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                  savedReply
                    ? 'bg-surface-card-dark border-white/10'
                    : 'bg-surface-card-dark border-gold/40'
                }`}
              >
                {/* Sender Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {sender.portrait && !failedPortraits[sender.id] ? (
                      <img
                        src={sender.portrait}
                        alt={sender.name}
                        onError={() =>
                          setFailedPortraits((prev) => ({
                            ...prev,
                            [sender.id]: true,
                          }))
                        }
                        className="w-11 h-11 rounded-full object-cover object-top border border-gold/40 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-brand border border-gold/40 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-gold-light" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-bold text-white truncate">
                          {sender.name}
                        </h3>
                        {sender.isSimulated && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[10px] font-semibold">
                            <Store className="w-3 h-3" />
                            Szimulált
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {sender.role}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${
                      savedReply
                        ? 'bg-emerald-950/60 border-emerald-500/35 text-emerald-300'
                        : 'bg-gold/15 border-gold/45 text-gold-light'
                    }`}
                  >
                    {savedReply ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Megválaszolva</span>
                      </>
                    ) : (
                      <span>Új sürgöny</span>
                    )}
                  </span>
                </div>

                {/* Timestamp & Subject */}
                <div className="space-y-1">
                  <p className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-gold-light shrink-0" />
                    <span>{msg.timestampLabel}</span>
                  </p>
                  <h4 className="text-sm sm:text-base font-bold text-gold-light break-words">
                    {msg.subject}
                  </h4>
                </div>

                {/* Half-Truth Archivist Warning (Prominent on felfedezo, subtle on nyomozo, hidden on mester) */}
                {msg.isHalfTruth && effectiveDifficulty === 'felfedezo' && (
                  <div className="rounded-xl bg-amber-950/50 border border-amber-500/40 p-3 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-amber-200">
                        Levéltári figyelmeztetés: Ellenőrizendő féligazság
                      </p>
                      <p className="text-[11px] text-amber-100/80 leading-relaxed">
                        A tanú állítása legendát vagy téves nyomot tartalmazhat — vesd össze a helyszíni bizonyítékokkal!
                      </p>
                    </div>
                  </div>
                )}

                {msg.isHalfTruth && effectiveDifficulty === 'nyomozo' && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-dark border border-amber-500/25 text-amber-300/85 text-[11px] font-medium">
                    <ShieldAlert className="w-3 h-3" />
                    <span>Levéltári megjegyzés: forráskritika ajánlott</span>
                  </div>
                )}

                {/* Incoming Message Bubble */}
                <div className="rounded-2xl rounded-tl-lg bg-surface-dark border border-white/10 p-3.5 sm:p-4">
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed break-words">
                    {msg.body}
                  </p>
                </div>

                {/* Reply Options OR Sent Exchange */}
                {!savedReply ? (
                  Array.isArray(msg.replyOptions) && msg.replyOptions.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        Válaszd ki a válaszod:
                      </p>
                      <div className="flex flex-col gap-2">
                        {msg.replyOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleSelectReply(msg.id, option)}
                            className="w-full text-left rounded-xl bg-brand/70 hover:bg-brand border border-gold/35 hover:border-gold/60 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs sm:text-sm font-medium text-white transition-colors"
                          >
                            <span className="break-words">{option.label}</span>
                            <Send className="w-3.5 h-3.5 text-gold-light shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {/* Player Reply Bubble */}
                    <div className="flex justify-end">
                      <div className="max-w-[90%] rounded-2xl rounded-tr-lg bg-brand border border-gold/40 px-3.5 py-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-light mb-1">
                          Te válaszoltál
                        </p>
                        <p className="text-xs sm:text-sm text-white leading-relaxed break-words">
                          {playerReplyBubbleText}
                        </p>
                      </div>
                    </div>

                    {/* Character Follow-up Response */}
                    {characterFollowupText && (
                      <div className="rounded-2xl rounded-tl-lg bg-surface-dark border border-gold/25 p-3.5 space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                          {sender.name} válasza
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed break-words">
                          {characterFollowupText}
                        </p>
                        {unlockedEvidenceId && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[11px] font-semibold">
                            <FilePlus2 className="w-3.5 h-3.5" />
                            <span>Új csatolmány került a Bizonyíték-dossziéba</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-6 text-center space-y-2">
          <div className="w-11 h-11 rounded-lg bg-brand/70 border border-gold/30 flex items-center justify-center mx-auto">
            <MessageSquare className="w-5 h-5 text-gold-light" />
          </div>
          <h3 className="text-sm font-bold text-white">
            Még nem érkezett sürgöny
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
            Indíts el egy nyomozói szálat az Áttekintés vagy a Küldetés fülön, és azonnal megkapod a Levéltáros első üzenetét.
          </p>
        </div>
      )}
    </div>
  );
}
