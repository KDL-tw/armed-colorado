/**
 * BillProcessDiagram — inline-SVG flowchart of the Colorado legislative process.
 *
 * Stage list and branch logic follow the General Assembly's official flowchart
 * (content.leg.colorado.gov/sites/default/files/how_a_bill_becomes_a_law_accessible.pdf).
 * Responsive: scales via viewBox; no fixed px width/height. Palette matches
 * src/app/globals.css (:root navy/oxblood/amber/muted/silver-muted).
 */

const NAVY = "#0a1a33";
const OXBLOOD = "#6b1520";
const AMBER = "#c47a12";
const MUTED = "#374151";
const SILVER_MUTED = "#7a8494";
const WHITE = "#faf9f6";

// Main spine geometry (centered column).
const BOX_X = 250;
const BOX_W = 400;
const BOX_H = 56;
const STEP = 88; // BOX_H + 32px arrow gap
const CENTER_X = BOX_X + BOX_W / 2; // 450
const TOP_Y = 20;

const SPINE = [
  {
    title: "1 · A bill is introduced",
    desc: "Filed in the House or the Senate — the first chamber.",
  },
  {
    title: "2 · First reading",
    desc: "Read by the chamber clerk; assigned to a committee.",
  },
  {
    title: "3 · Committee hearing & vote",
    desc: "The committee of reference hears the bill and votes.",
  },
  {
    title: "4 · Second reading",
    desc: "Floor debate, amendments, and a voice vote.",
  },
  {
    title: "5 · Third reading",
    desc: "Final recorded vote in the first chamber.",
  },
  {
    title: "6 · Sent to the second chamber",
    desc: "The other chamber repeats steps 1–5.",
  },
  {
    title: "7 · Governor's action",
    desc: "Sent to the Governor (unless referred to the people).",
  },
];

// Governor's three outcomes (row below the spine).
const OUTCOMES = [
  {
    x: 30,
    action: "Signed, or becomes law without signature",
    result: "BILL BECOMES LAW",
    law: true,
  },
  {
    x: 325,
    action: "Vetoed, then overridden by two-thirds of each chamber",
    result: "BILL BECOMES LAW",
    law: true,
  },
  {
    x: 620,
    action: "Vetoed, not overridden",
    result: "BILL FAILS",
    law: false,
  },
];
const OUT_Y = 668;
const OUT_W = 250;
const OUT_H = 76;

function StageBox({ y, title, desc }: { y: number; title: string; desc: string }) {
  return (
    <g>
      <rect
        x={BOX_X}
        y={y}
        width={BOX_W}
        height={BOX_H}
        rx={8}
        fill={WHITE}
        stroke={NAVY}
        strokeWidth={1.5}
      />
      <text x={CENTER_X} y={y + 23} textAnchor="middle" fontSize={15} fontWeight={700} fill={NAVY}>
        {title}
      </text>
      <text x={CENTER_X} y={y + 43} textAnchor="middle" fontSize={12.5} fill={MUTED}>
        {desc}
      </text>
    </g>
  );
}

export function BillProcessDiagram() {
  return (
    <svg
      viewBox="0 0 900 770"
      width="100%"
      height="auto"
      role="img"
      aria-label="Flowchart of how a bill becomes a law in Colorado: a bill is introduced in one chamber, passes through first reading, committee, second reading, and third reading, moves to the second chamber, and is then acted on by the Governor — signed, vetoed and overridden, or vetoed and not overridden. A conference committee can reconcile differences, and a bill referred to the people is decided at an election."
      className="my-6"
    >
      <defs>
        <marker
          id="bp-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={NAVY} />
        </marker>
        <marker
          id="bp-arrow-amber"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={AMBER} />
        </marker>
      </defs>

      {/* Main spine: 7 stage boxes + connecting arrows */}
      {SPINE.map((s, i) => {
        const y = TOP_Y + i * STEP;
        return (
          <g key={s.title}>
            <StageBox y={y} title={s.title} desc={s.desc} />
            {i < SPINE.length - 1 && (
              <line
                x1={CENTER_X}
                y1={y + BOX_H}
                x2={CENTER_X}
                y2={y + STEP}
                stroke={NAVY}
                strokeWidth={1.5}
                markerEnd="url(#bp-arrow)"
              />
            )}
          </g>
        );
      })}

      {/* Conference committee — side branch off stage 6 (second chamber) */}
      <line
        x1={650}
        y1={488}
        x2={678}
        y2={488}
        stroke={AMBER}
        strokeWidth={1.5}
        markerEnd="url(#bp-arrow-amber)"
      />
      <rect
        x={680}
        y={442}
        width={200}
        height={92}
        rx={8}
        fill={WHITE}
        stroke={AMBER}
        strokeWidth={1.5}
      />
      <text x={780} y={466} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={AMBER}>
        Conference committee
      </text>
      <text x={780} y={486} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        If the second chamber amends
      </text>
      <text x={780} y={502} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        and the first rejects: members
      </text>
      <text x={780} y={518} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        of both reconcile; report
      </text>
      <text x={780} y={534} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        adopted by both chambers.
      </text>

      {/* Referred to the people — side branch off stage 7 (Governor) */}
      <line
        x1={250}
        y1={576}
        x2={222}
        y2={576}
        stroke={AMBER}
        strokeWidth={1.5}
        markerEnd="url(#bp-arrow-amber)"
      />
      <rect
        x={20}
        y={522}
        width={200}
        height={108}
        rx={8}
        fill={WHITE}
        stroke={AMBER}
        strokeWidth={1.5}
      />
      <text x={120} y={548} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={AMBER}>
        Referred to the people
      </text>
      <text x={120} y={570} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        A referred bill skips the
      </text>
      <text x={120} y={586} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        Governor. An election is
      </text>
      <text x={120} y={602} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        held; the people approve
      </text>
      <text x={120} y={618} textAnchor="middle" fontSize={11.5} fill={MUTED}>
        or reject it.
      </text>

      {/* Governor's fork: junction + three outcome boxes */}
      <line x1={CENTER_X} y1={604} x2={CENTER_X} y2={636} stroke={NAVY} strokeWidth={1.5} />
      <line x1={155} y1={636} x2={745} y2={636} stroke={NAVY} strokeWidth={1.5} />
      {OUTCOMES.map((o) => {
        const cx = o.x + OUT_W / 2;
        return (
          <g key={o.action}>
            <line
              x1={cx}
              y1={636}
              x2={cx}
              y2={OUT_Y}
              stroke={NAVY}
              strokeWidth={1.5}
              markerEnd="url(#bp-arrow)"
            />
            <rect
              x={o.x}
              y={OUT_Y}
              width={OUT_W}
              height={OUT_H}
              rx={8}
              fill={o.law ? OXBLOOD : WHITE}
              stroke={o.law ? OXBLOOD : SILVER_MUTED}
              strokeWidth={1.5}
            />
            <text
              x={cx}
              y={OUT_Y + 26}
              textAnchor="middle"
              fontSize={12}
              fill={o.law ? "#f3d9c9" : MUTED}
            >
              {o.action}
            </text>
            <text
              x={cx}
              y={OUT_Y + 52}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill={o.law ? WHITE : SILVER_MUTED}
            >
              {o.result}
            </text>
          </g>
        );
      })}
    </svg>
  );
}