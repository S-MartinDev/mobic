import type { CSSProperties } from "react";
import type { Subject } from "@/types/mobic";

const ink: Record<Subject, string> = {
  "aqa-biology": "#36CCA0",
  "aqa-chemistry": "#F6AE49",
  "aqa-physics": "#B694FF",
  "edexcel-maths": "#4DC9E8",
  "edexcel-further-maths": "#8A99FF",
  "aqa-economics": "#F2839A",
  "ocr-computer-science": "#30C5BB",
};

export const gameStyle = (subject: Subject) => ({ "--game-ink": ink[subject] } as CSSProperties);

const glyphs: Record<string, string> = {
  daily: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M9 15l2 2 4-4",
  blitz: "M14 2 4 14h7l-1 8 10-12h-7z",
  match: "M7 4h10a2 2 0 0 1 2 2v9M4 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM6 14l2 2 3-4",
  gravity: "M12 2v11m-4-4 4 4 4-4M4 17c-3 6 19 6 16 0M6 6v1m12-2v1",
  hangman: "M3 19h18M6 15l4-11h2l4 11M8 11h6m4 4h3",
  markscheme: "M4 6l2 2 3-4m3 2h8M4 13l2 2 3-4m3 2h8M5 20h2m5 0h8",
  order: "M4 4h8M4 10h6M4 16h4M17 5v15m-4-4 4 4 4-4",
  chess: "M5 21h14M7 18c0-4 3-5 4-8l-5 3-2-3 5-6 4-2v3c5 2 5 8 5 13H7ZM9 8h.3",
};

export function GameGlyph({ id }: { id: string }) {
  return (
    <svg className="game-glyph shrink-0" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={glyphs[id]} />
    </svg>
  );
}

const steps = Array.from({ length: 13 }, (_, i) => i);

function Drawing({ subject }: { subject: Subject }) {
  switch (subject) {
    case "aqa-biology":
      return <g transform="rotate(-27 160 100)">
        {[1, -1].map(sign => <path key={sign} strokeWidth="3" transform={`translate(0 100) scale(1 ${sign})`} d="M-40 0q50 -94 100 0t100 0t100 0t100 0" />)}
        {Array.from({length: 40}, (_, i) => {
          const h = 188 * (i % 10) * (10 - i % 10) / 100;
          return <path key={i} d={`M${10*i-40} ${100-h}v${2*h}`} />;
        })}
      </g>;
    case "aqa-chemistry":
      return <g transform="rotate(-14 160 100)">
        <path strokeWidth="2" d="M66 70l46-27 46 27v54l-46 27-46-27zM158 70l46-27 46 27v54l-46 27-46-27M66 70 20 43M112 151v53m92-53v53m46-134 46-27m-46 81 46 27 46-27M204 43v-54"/>
        <circle cx="112" cy="97" r="33"/>
        {[[66,70],[204,43],[250,124],[296,151],[112,151]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6" fill="currentColor"/>)}
      </g>;
    case "aqa-physics":
      return <g>
        {[0,60,120].map(a => <ellipse key={a} cx="195" cy="92" rx="106" ry="39" transform={`rotate(${a} 195 92)`} />)}
        <circle cx="195" cy="92" r="7" fill="currentColor"/><circle cx="89" cy="92" r="4" fill="currentColor"/>
        <path strokeWidth="2.5" d="M-10 110q35-130 70 0t70 0t70 0t70 0t70 0"/>
      </g>;
    case "edexcel-maths":
      return <g>
        {steps.map(i => <path key={i} opacity=".45" d={`M${i*25} 0v200M0 ${i*25}h320`} />)}
        <path d="M125 0v200M0 125h320"/><path strokeWidth="2.5" d="M-10 185Q110 -95 170 85T290 -30M20 195 286 5" />
      </g>;
    case "edexcel-further-maths":
      return <g>
        {steps.map(i => <rect key={i} x="100" y="20" width="160" height="160" transform={`translate(180 100) rotate(${i*13}) scale(${.9**i}) translate(-180 -100)`} />)}
        <path d="M180 0v200M0 100h320M180 100l100-65"/><circle cx="180" cy="100" r="119"/>
      </g>;
    case "aqa-economics":
      return <g>
        <path d="M40 10v165h265M40 100h130v75" strokeDasharray="4 4"/>
        <path strokeWidth="2.5" d="M60 25 280 175M60 175 280 25"/><path d="M100 175 320 25M40 86h150v89" strokeDasharray="5 4"/>
        <circle cx="170" cy="100" r="5" fill="currentColor"/><circle cx="190" cy="86" r="5" fill="currentColor"/>
      </g>;
    case "ocr-computer-science":
      return <g transform="rotate(-15 160 100)">
        <rect x="122" y="62" width="76" height="76" rx="6"/><rect x="136" y="76" width="48" height="48" rx="3"/>
        {[0,90,180,270].map(a => <g key={a} transform={`rotate(${a} 160 100)`}>
          <path d="M122 76H90L56 42H0M122 92H2M122 108H75L33 150H0M122 124H83"/>
          <circle cx="80" cy="124" r="3"/><circle cx="56" cy="42" r="3" fill="currentColor"/>
        </g>)}
      </g>;
  }
}

export function GameArt({ subject }: { subject: Subject }) {
  return (
    <div className="game-art" aria-hidden>
      <svg viewBox="0 0 320 200" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <Drawing subject={subject} />
      </svg>
    </div>
  );
}
