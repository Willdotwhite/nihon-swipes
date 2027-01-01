import { BadgeMon, IconBlitz, IconBookmark, IconKamon, IconSun } from './Icons'

function renderBannerGlyph(bannerToast) {
  if (bannerToast.badgeId) return <BadgeMon id={bannerToast.badgeId} size={17} />
  if (bannerToast.kind === 'daily') return <IconSun size={16} />
  if (bannerToast.stamp) return <span className="banner-toast-kanji">{bannerToast.stamp}</span>
  return <IconKamon size={16} />
}

export const FeedbackOverlay = ({
  popups,
  particles,
  bannerToast,
  missedToast,
  isMissedSaved,
  onSaveMissedCard,
  showFirstSwipeHint,
  isBlitzReady
}) => {
  return (
    <div className="feedback-layer" aria-live="polite">
      {/* Achievement / Level-up / Daily Goal ceremonial toast */}
      {bannerToast && (
        <div key={bannerToast.id} className={`banner-toast banner-toast-${bannerToast.tone || 'gold'}`}>
          <span className="banner-toast-icon" aria-hidden="true">
            {renderBannerGlyph(bannerToast)}
          </span>
          <div className="banner-toast-copy">
            <strong>{bannerToast.title}</strong>
            {bannerToast.subtitle && <span>{bannerToast.subtitle}</span>}
          </div>
        </div>
      )}

      {/* Floating score & combo popups */}
      {popups.map((p) => (
        <div key={p.id} className={`float-popup float-popup-${p.tone} float-popup-${p.dir}`}>
          <span className="float-popup-main">{p.text}</span>
          {p.sub && <span className="float-popup-sub">{p.sub}</span>}
        </div>
      ))}

      {/* Subtle gold-leaf particle flecks */}
      {particles.map((burst) => (
        <div key={burst.id} className={`spark-burst spark-burst-${burst.dir}`}>
          {burst.sparks.map((s) => (
            <span
              key={s.id}
              className={`spark spark-${s.kind}`}
              style={{
                '--tx': `${s.tx}px`,
                '--ty': `${s.ty}px`,
                '--rot': `${s.rot}deg`,
                '--size': `${s.size}px`
              }}
            />
          ))}
        </div>
      ))}

      {/* Subtle editorial hint for brand-new players or Blitz ready state */}
      {!missedToast && (isBlitzReady || showFirstSwipeHint) && (
        <div className={`swipe-hint-pill${isBlitzReady ? ' is-blitz' : ''}`}>
          {isBlitzReady ? (
            <>
              <IconBlitz size={11} />
              <span>
                Swipe first card <span className="hint-desktop-only">or press ← / → </span>to begin 60s Blitz
              </span>
            </>
          ) : (
            <span>
              Swipe left or right to match<span className="hint-desktop-only"> · ← / → keys supported</span>
            </span>
          )}
        </div>
      )}

      {/* Non-blocking missed-card learning bar with 1-tap Review save */}
      {missedToast && (
        <div key={missedToast.id} className="missed-toast">
          <div className="missed-toast-text">
            <span className="missed-toast-jp">{missedToast.card.getKanjiOrFurigana()}</span>
            {missedToast.card.hasKanji() && <span className="missed-toast-reading">{missedToast.card.furigana}</span>}
            <span className="missed-toast-sep">—</span>
            <span className="missed-toast-meaning">{missedToast.card.meaning}</span>
          </div>
          <button
            type="button"
            className={`missed-toast-save${isMissedSaved ? ' is-saved' : ''}`}
            onClick={() => onSaveMissedCard(missedToast.card)}>
            <IconBookmark size={11} filled={isMissedSaved} />
            <span>{isMissedSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
