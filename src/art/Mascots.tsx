/**
 * Eigene Maskottchen (reine SVG-Zeichnungen, keine fremden Figuren):
 * - Pipp: kleiner flauschiger Flügelwicht mit leuchtendem Kristall-Bommel (Tutorial-Begleiter)
 * - Brisko: großer gelber Laufvogel mit blauem Federkamm und Sattel (Reittier)
 * - Lyra: Zeitwächterin mit Stundenglas-Stab (Heldin)
 */

export type Mood = 'happy' | 'talk' | 'sad' | 'wow';

export function Pipp({ mood = 'happy', size = 110, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const mouth = {
    happy: 'M52 74 Q60 82 68 74',
    talk: 'M54 73 Q60 84 66 73 Q60 78 54 73 Z',
    sad: 'M53 79 Q60 72 67 79',
    wow: 'M56 72 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0',
  }[mood];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={`mascot pipp ${className}`} aria-label="Pipp, der Flügelwicht">
      <defs>
        <radialGradient id="pipp-body" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#eee2ff" />
          <stop offset="100%" stopColor="#c9b5f0" />
        </radialGradient>
        <radialGradient id="pipp-bommel" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#7ff6e6" />
          <stop offset="100%" stopColor="#1fb3c9" />
        </radialGradient>
        <linearGradient id="pipp-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#dff6ff" />
          <stop offset="100%" stopColor="#6fd3ea" />
        </linearGradient>
      </defs>
      {/* Flügel */}
      <g className="wing wing-l"><path d="M36 58 C 14 40, 4 52, 8 64 C 12 70, 20 66, 22 72 C 26 78, 34 70, 38 66 Z" fill="url(#pipp-wing)" stroke="#9adff0" strokeWidth="1.2" /></g>
      <g className="wing wing-r"><path d="M84 58 C 106 40, 116 52, 112 64 C 108 70, 100 66, 98 72 C 94 78, 86 70, 82 66 Z" fill="url(#pipp-wing)" stroke="#9adff0" strokeWidth="1.2" /></g>
      {/* Fühler mit Bommel */}
      <path d="M60 34 Q 58 20 68 12" stroke="#a48ad8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <g className="bommel">
        <circle cx="69" cy="11" r="10" fill="#7ff6e6" opacity="0.35" />
        <path d="M69 3 L71.5 8.5 L77 11 L71.5 13.5 L69 19 L66.5 13.5 L61 11 L66.5 8.5 Z" fill="url(#pipp-bommel)" stroke="#ffffff" strokeWidth="0.8" />
      </g>
      {/* Körper (flauschig) */}
      {Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2;
        return <circle key={k} cx={60 + Math.cos(a) * 29} cy={64 + Math.sin(a) * 27} r="7" fill="url(#pipp-body)" />;
      })}
      <ellipse cx="60" cy="64" rx="30" ry="28" fill="url(#pipp-body)" />
      {/* Ohrbüschel */}
      <path d="M38 44 L33 30 L46 39 Z" fill="#e6d8ff" stroke="#c9b5f0" />
      <path d="M82 44 L87 30 L74 39 Z" fill="#e6d8ff" stroke="#c9b5f0" />
      <ellipse cx="60" cy="76" rx="15" ry="11" fill="#fff" opacity="0.7" />
      {/* Gesicht */}
      <g className="eyes">
        <ellipse cx="49" cy="60" rx="6.5" ry={mood === 'wow' ? 8.5 : 7.5} fill="#2b1f4a" />
        <ellipse cx="71" cy="60" rx="6.5" ry={mood === 'wow' ? 8.5 : 7.5} fill="#2b1f4a" />
        <circle cx="51" cy="57" r="2.4" fill="#fff" />
        <circle cx="73" cy="57" r="2.4" fill="#fff" />
        <circle cx="47" cy="63" r="1.1" fill="#9be8ff" />
        <circle cx="69" cy="63" r="1.1" fill="#9be8ff" />
      </g>
      {mood === 'sad' && <path d="M43 50 L53 53 M77 50 L67 53" stroke="#6a5a90" strokeWidth="1.5" />}
      <ellipse cx="40" cy="70" rx="5" ry="3" fill="#ff9cc0" opacity="0.6" />
      <ellipse cx="80" cy="70" rx="5" ry="3" fill="#ff9cc0" opacity="0.6" />
      <path d={mouth} stroke="#5a3a6e" strokeWidth="2" fill={mood === 'talk' || mood === 'wow' ? '#ff8fb0' : 'none'} strokeLinecap="round" />
      {/* Ärmchen und Füße */}
      <ellipse cx="34" cy="80" rx="5" ry="7" fill="#e6d8ff" transform="rotate(25 34 80)" />
      <ellipse cx="86" cy="80" rx="5" ry="7" fill="#e6d8ff" transform="rotate(-25 86 80)" />
      <ellipse cx="50" cy="93" rx="7" ry="4" fill="#d9c8fb" />
      <ellipse cx="70" cy="93" rx="7" ry="4" fill="#d9c8fb" />
    </svg>
  );
}

export function Brisko({ size = 180, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 220 220" width={size} height={size} className={`mascot brisko ${className}`} aria-label="Brisko, der Laufvogel">
      <defs>
        <radialGradient id="br-body" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fff2a8" />
          <stop offset="55%" stopColor="#ffd23f" />
          <stop offset="100%" stopColor="#e0a516" />
        </radialGradient>
        <linearGradient id="br-crest" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9be8ff" />
          <stop offset="100%" stopColor="#2f6fe0" />
        </linearGradient>
      </defs>
      <g className="brisko-run">
        {/* Schwanzfächer */}
        <path d="M58 104 C 20 80, 10 96, 14 110 C 22 106, 30 108, 34 114 C 26 120, 24 130, 30 138 C 40 128, 52 124, 62 122 Z" fill="url(#br-crest)" stroke="#1d4ea8" strokeWidth="1.5" />
        <path d="M60 112 C 34 108, 26 122, 30 132" stroke="#ffe27a" strokeWidth="3" fill="none" />
        {/* Beine */}
        <g className="leg leg-back">
          <path d="M96 140 L86 166 L100 192" stroke="#e8792b" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M100 192 l14 2 M100 192 l10 8 M100 192 l-6 6" stroke="#e8792b" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="leg leg-front">
          <path d="M122 140 L134 166 L122 194" stroke="#f08a33" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M122 194 l14 0 M122 194 l10 7 M122 194 l-7 5" stroke="#f08a33" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* Körper */}
        <ellipse cx="108" cy="114" rx="54" ry="38" fill="url(#br-body)" stroke="#c98a10" strokeWidth="1.5" />
        {/* Flügel */}
        <path d="M86 102 C 110 92, 138 100, 142 116 C 130 116, 124 124, 112 126 C 104 120, 92 118, 86 102 Z" fill="#f4bb22" stroke="#c98a10" strokeWidth="1.2" />
        <path d="M100 108 C 114 106, 126 110, 134 116" stroke="#c98a10" strokeWidth="1" fill="none" />
        {/* Sattel */}
        <path d="M84 86 C 96 74, 124 74, 134 86 L130 96 C 118 90, 98 90, 88 96 Z" fill="#7a3db8" stroke="#ffd76a" strokeWidth="2" />
        <path d="M110 94 L110 122" stroke="#ffd76a" strokeWidth="2" />
        <rect x="104" y="120" width="12" height="7" rx="2" fill="none" stroke="#ffd76a" strokeWidth="2" />
        {/* Hals und Kopf */}
        <path d="M140 100 C 150 84, 150 66, 152 54 L172 58 C 168 74, 166 92, 156 108 Z" fill="url(#br-body)" stroke="#c98a10" strokeWidth="1.2" />
        {/* Halstuch */}
        <path d="M144 92 C 154 98, 164 96, 168 88 L166 80 C 160 88, 152 88, 146 84 Z" fill="#c03a6b" />
        <path className="scarf" d="M146 90 C 132 96, 124 90, 116 96 C 126 100, 134 102, 148 96 Z" fill="#e0558a" />
        <circle cx="162" cy="46" r="24" fill="url(#br-body)" stroke="#c98a10" strokeWidth="1.2" />
        {/* Federkamm (blau, nach hinten gestrichen) */}
        <path d="M150 28 C 132 14, 120 22, 116 30 C 128 28, 138 32, 146 36 Z" fill="url(#br-crest)" />
        <path d="M156 24 C 144 6, 130 8, 124 14 C 136 16, 146 22, 152 30 Z" fill="url(#br-crest)" />
        <path d="M164 22 C 160 4, 148 0, 140 2 C 150 8, 156 16, 158 26 Z" fill="url(#br-crest)" />
        {/* Schnabel */}
        <path d="M182 42 L206 50 L182 58 Z" fill="#f08a33" stroke="#c4621c" strokeWidth="1" />
        <path d="M182 50 L200 51" stroke="#c4621c" strokeWidth="1" />
        {/* Auge */}
        <ellipse cx="170" cy="42" rx="5.5" ry="6.5" fill="#2a2140" />
        <circle cx="172" cy="40" r="2" fill="#fff" />
        <path d="M163 34 Q170 30 177 34" stroke="#c98a10" strokeWidth="1.5" fill="none" />
        <ellipse cx="160" cy="54" rx="5" ry="3" fill="#ff9c7a" opacity="0.55" />
      </g>
    </svg>
  );
}

export function Lyra({ size = 150, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 140 220" width={size * 0.64} height={size} className={`mascot lyra ${className}`} aria-label="Lyra, die Zeitwächterin">
      <defs>
        <linearGradient id="ly-cape" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6a49c9" />
          <stop offset="100%" stopColor="#25175e" />
        </linearGradient>
        <linearGradient id="ly-armor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6f0ff" />
          <stop offset="100%" stopColor="#9aa8d8" />
        </linearGradient>
        <radialGradient id="ly-orb" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#9fe9ff" />
          <stop offset="100%" stopColor="#3d7bd9" />
        </radialGradient>
      </defs>
      {/* Umhang */}
      <path className="cape" d="M48 62 C 24 110, 18 170, 14 212 L 108 212 C 104 170, 98 110, 86 62 Z" fill="url(#ly-cape)" />
      {/* Stab */}
      <path d="M112 40 L104 212" stroke="#c9a14a" strokeWidth="4" strokeLinecap="round" />
      <g className="orb-glow">
        <circle cx="113" cy="32" r="16" fill="#9fe9ff" opacity="0.25" />
        <circle cx="113" cy="32" r="10" fill="url(#ly-orb)" stroke="#ffe08a" strokeWidth="2" />
        <path d="M113 25 L113 32 L118 35" stroke="#1d3a7a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
      {/* Körper */}
      <path d="M50 70 L84 70 L92 150 L42 150 Z" fill="url(#ly-armor)" stroke="#6d7bb0" />
      <path d="M42 150 L92 150 L100 200 L34 200 Z" fill="#3b2a8a" />
      <path d="M67 72 L67 148" stroke="#c9a14a" strokeWidth="2" />
      <circle cx="67" cy="96" r="7" fill="url(#ly-orb)" stroke="#c9a14a" strokeWidth="2" />
      {/* Arm am Stab */}
      <path d="M84 78 C 96 86, 102 90, 106 92" stroke="url(#ly-armor)" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="107" cy="93" r="5" fill="#f3d2b8" />
      {/* Kopf */}
      <path d="M44 38 C 44 10, 90 10, 90 38 L 94 76 C 84 66, 50 66, 40 76 Z" fill="#e9ecff" />
      <ellipse cx="67" cy="44" rx="16" ry="19" fill="#f3d2b8" />
      <path d="M50 36 C 54 20, 82 20, 86 36 C 76 30, 60 30, 50 36 Z" fill="#e9ecff" />
      <path d="M60 46 l4 1 M70 47 l4 -1" stroke="#3a2a5a" strokeWidth="2" strokeLinecap="round" />
      <path d="M63 56 Q67 58 71 56" stroke="#b56a6a" strokeWidth="1.5" fill="none" />
      {/* Diadem */}
      <path d="M52 30 Q67 22 82 30" stroke="#c9a14a" strokeWidth="2.5" fill="none" />
      <path d="M67 22 l3 5 l-3 4 l-3 -4 Z" fill="#9fe9ff" stroke="#c9a14a" />
    </svg>
  );
}
