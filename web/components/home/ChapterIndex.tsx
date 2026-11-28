import Reveal from "@/components/home/Reveal";

/**
 * The top of the sheet: one sentence for what the page is about, and the four
 * chapters as a row of marks you can jump to. Every mark is drawn from the
 * thing it names — the board, the matrix with its played diagonal, the flag,
 * the multiplier — so the index is a legend of the page rather than a row of
 * stock icons (§9: no icon library).
 */
const CHAPTERS = [
  { href: "#predict", label: "Predict", glyph: <BoardGlyph /> },
  { href: "#opponent", label: "The model", glyph: <MatrixGlyph /> },
  { href: "#last-race", label: "Proof", glyph: <FlagGlyph /> },
  { href: "#score", label: "Score", glyph: <MultGlyph /> },
];

export default function ChapterIndex() {
  return (
    <Reveal className="mx-auto flex w-[min(48rem,calc(100%-2rem))] flex-col items-center pt-24 pb-8 text-center sm:pt-28">
      <p className="display text-2xl leading-snug font-extrabold tracking-tight sm:text-[2rem]">
        Not a guessing game.
        <br />
        <span className="text-ink-dim">A season against a machine.</span>
      </p>

      <nav aria-label="On this page" className="mt-12 w-full">
        <ul className="grid grid-cols-4 gap-2 sm:gap-6">
          {CHAPTERS.map((c) => (
            <li key={c.href}>
              <a
                href={c.href}
                className="pressable group flex flex-col items-center gap-3 rounded-control py-2"
              >
                <span className="flex h-9 items-center text-ink-dim transition-colors duration-200 group-hover:text-race">
                  {c.glyph}
                </span>
                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-ink-mute uppercase transition-colors group-hover:text-ink sm:text-[0.65rem]">
                  {c.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Reveal>
  );
}

/** The pick board: ten rows, cut to four, the first one being placed. */
function BoardGlyph() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-8">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M5 8h22M5 14h22M5 20h16" />
        <path d="M5 26h9" strokeDasharray="2 3" />
      </g>
    </svg>
  );
}

/** A corner of the matrix, with the diagonal it plays filled. */
function MatrixGlyph() {
  const cells = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      cells.push(
        <rect
          key={`${r}${c}`}
          x={4 + c * 6.5}
          y={4 + r * 6.5}
          width="5"
          height="5"
          fill="currentColor"
          opacity={r === c ? 1 : Math.abs(r - c) === 1 ? 0.35 : 0.12}
        />,
      );
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-8">
      {cells}
    </svg>
  );
}

/** The chequered flag, at the size of a mark. */
function FlagGlyph() {
  const cells = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      cells.push(
        <rect
          key={`${r}${c}`}
          x={7 + c * 5}
          y={6 + r * 5}
          width="5"
          height="5"
          fill="currentColor"
          opacity={(r + c) % 2 === 0 ? 1 : 0.15}
        />,
      );
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-8">
      <path d="M7 6v21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {cells}
    </svg>
  );
}

/** The multiplier, set the way the matrix and the rules print it. */
function MultGlyph() {
  return (
    <span className="font-mono text-[1.35rem] leading-none font-semibold tracking-tight">
      ×3
    </span>
  );
}
