const svgProps = (size = 15, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  className: className || undefined,
  'aria-hidden': true
})

/* Subtle Imperial crest / Kamon inspired emblem */
export const IconKamon = ({ size = 16, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <rect x="4" y="4" width="16" height="16" transform="rotate(45 12 12)" />
    <rect x="8.5" y="8.5" width="7" height="7" transform="rotate(45 12 12)" />
  </svg>
)

export const IconUndo = ({ size = 14, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M9 7L4 12l5 5" />
    <path d="M4.5 12H15a4.5 4.5 0 1 1 0 9h-2" />
  </svg>
)

export const IconBookmark = ({ size = 14, filled = false, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M6 3h12v18l-6-4.2L6 21V3z" fill={filled ? 'currentColor' : 'none'} />
  </svg>
)

export const IconReviewDeck = ({ size = 14, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <rect x="4" y="5" width="12" height="15" />
    <path d="M8 5V2.5h12V17h-4" />
  </svg>
)

export const IconSettings = ({ size = 15, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
    <rect x="7" y="5.5" width="3" height="3" fill="currentColor" />
    <rect x="14" y="10.5" width="3" height="3" fill="currentColor" />
    <rect x="9" y="15.5" width="3" height="3" fill="currentColor" />
  </svg>
)

export const IconSoundOn = ({ size = 15, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M11 6L6.5 9.5H3v5h3.5L11 18V6z" />
    <path d="M15 9a4.5 4.5 0 0 1 0 6" />
    <path d="M18 6.5a8 8 0 0 1 0 11" />
  </svg>
)

export const IconSoundOff = ({ size = 15, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M11 6L6.5 9.5H3v5h3.5L11 18V6z" />
    <line x1="16" y1="9.5" x2="21" y2="14.5" />
    <line x1="21" y1="9.5" x2="16" y2="14.5" />
  </svg>
)

export const IconClose = ({ size = 14, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <line x1="5" y1="5" x2="19" y2="19" />
    <line x1="19" y1="5" x2="5" y2="19" />
  </svg>
)

export const IconBlitz = ({ size = 13, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <polygon points="13 2 5 13 11.5 13 10.5 22 19 11 12.5 11 13 2" fill="currentColor" stroke="none" />
  </svg>
)

export const IconStreak = ({ size = 13, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M12 2.5L15.2 9.5L21.5 12L15.2 14.5L12 21.5L8.8 14.5L2.5 12L8.8 9.5L12 2.5Z" fill="currentColor" stroke="none" />
  </svg>
)

export const IconArrowRight = ({ size = 13, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <line x1="4" y1="12" x2="19" y2="12" />
    <polyline points="13.5 6.5 19 12 13.5 17.5" />
  </svg>
)

export const IconChevronLeft = ({ size = 11, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <polyline points="15 5 8 12 15 19" />
  </svg>
)

export const IconChevronRight = ({ size = 11, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <polyline points="9 5 16 12 9 19" />
  </svg>
)

export const IconCheck = ({ size = 11, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <polyline points="4.5 12.5 9.5 17.5 19.5 6.5" strokeWidth="2" />
  </svg>
)

export const IconSun = ({ size = 14, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <circle cx="12" cy="12" r="4.5" />
    <line x1="12" y1="2.5" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="21.5" />
    <line x1="2.5" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="21.5" y2="12" />
    <line x1="5.3" y1="5.3" x2="7.1" y2="7.1" />
    <line x1="16.9" y1="16.9" x2="18.7" y2="18.7" />
    <line x1="18.7" y1="5.3" x2="16.9" y2="7.1" />
    <line x1="7.1" y1="16.9" x2="5.3" y2="18.7" />
  </svg>
)

export const IconTorii = ({ size = 15, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <line x1="3" y1="6" x2="21" y2="6" strokeWidth="1.8" />
    <line x1="5" y1="10" x2="19" y2="10" />
    <line x1="7.5" y1="6" x2="7.5" y2="20" />
    <line x1="16.5" y1="6" x2="16.5" y2="20" />
    <line x1="12" y1="6" x2="12" y2="10" />
  </svg>
)

export const IconCrown = ({ size = 15, className = '' }) => (
  <svg {...svgProps(size, className)}>
    <path d="M4 18h16v-9l-4 3-4-6-4 6-4-3v9z" />
  </svg>
)

/* Bespoke Dojo Stamp Mon emblems — zero emojis */
export const BadgeMon = ({ id, size = 18 }) => {
  switch (id) {
    case 'first-burst':
      return (
        <svg {...svgProps(size)}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'flawless':
      return <span className="badge-mon-kanji">極</span>
    case 'streak-10':
      return <IconStreak size={size} />
    case 'streak-20':
      return (
        <svg {...svgProps(size)}>
          <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'quick-draw':
      return (
        <svg {...svgProps(size)}>
          <line x1="3" y1="8" x2="15" y2="8" />
          <line x1="6" y1="12" x2="21" y2="12" />
          <line x1="4" y1="16" x2="16" y2="16" />
        </svg>
      )
    case 'blitz-250':
      return <IconBlitz size={size} />
    case 'blitz-600':
      return <IconCrown size={size} />
    case 'master-10':
      return <IconKamon size={size} />
    case 'master-50':
      return <IconTorii size={size} />
    case 'daily-goal':
      return <IconSun size={size} />
    default:
      return <IconKamon size={size} />
  }
}
