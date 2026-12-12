import type { ScenarioId } from "@/lib/scenarios";

export function DeskArt({ scenario }: { scenario: ScenarioId }) {
  return (
    <svg className="desk-art" aria-hidden="true" viewBox="0 0 530 300" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="paper-grid" width="19" height="19" patternUnits="userSpaceOnUse">
          <path d="M19 0H0V19" stroke="#29221F" strokeOpacity=".16" />
        </pattern>
        <pattern id="ink-dots" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="#29221F" opacity=".35" />
        </pattern>
      </defs>
      <path d="M33 28H479V269H33z" fill="url(#paper-grid)" />
      <g stroke="#29221F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M68 53v18m-9-9h18m408 90v16m-8-8h16M153 253v14m-7-7h14" />
        <path d="M464 40l3 9 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#fff8ed" />
        <path d="M58 213l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#fff8ed" />
        <path d="M88 264h33m276-232h38m-42 6h28" strokeDasharray="2 5" />
        <path d="M92 93c17-29 58-49 83-40m235 199c41 0 74-14 84-43" strokeDasharray="4 7" />
        <g transform="translate(340 67) rotate(12)">
          <path d="M4 4h109v150l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-5 5z" fill="#29221F" />
          <path d="M0 0h109v150l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-5 5z" fill="#fff8ed" />
          <path d="M17 21h75v21H17z" fill="#a9bbff" />
          <path d="M23 30h34m7 0h21M18 56h28m13 0h32M18 66h45m9 0h19M18 76h16m5 0h52M18 98h73" />
          <path d="M54 112h38m-25 10h25" strokeWidth="3" />
        </g>
        {scenario === "illustration" && <g transform="translate(84 92) rotate(-10)">
          <rect x="6" y="7" width="238" height="147" rx="14" fill="#29221F" />
          <rect width="238" height="147" rx="14" fill="#393131" />
          <rect x="12" y="10" width="214" height="126" rx="7" fill="#fff8ed" />
          <rect x="24" y="23" width="153" height="101" rx="2" fill="#fab48e" />
          <path d="M42 103c11-36 44-53 77-41 15 5 30 19 40 40z" fill="#ff7945" />
          <path d="M73 76h43v14a16 16 0 0 1-16 16H89a16 16 0 0 1-16-16z" fill="#fff8ed" />
          <path d="M116 79h5a6 6 0 0 1 0 12h-5M90 68c-7-7 6-8 0-17m13 17c-7-7 6-8 0-17" />
          <path d="M35 35v10m-5-5h10m110 7v14m-7-7h14m-14 61h22M49 114h18" />
          <path d="M190 25h25v17h-25z" fill="#ff7945" />
          <path d="M190 49h25v17h-25z" fill="#a9bbff" />
          <path d="M190 73h25v17h-25z" fill="#fab48e" />
          <path d="M191 102h24m-24 8h19m-19 8h14" />
          <path d="M142 139l45-75 8 5-45 76-10 8z" fill="#a9bbff" />
          <path d="M141 145l7 4-8 4z" fill="#29221F" />
        </g>}
        {scenario === "editing" && <g transform="translate(80 91) rotate(-8)">
          <rect x="6" y="7" width="244" height="151" rx="12" fill="#29221F" />
          <rect width="244" height="151" rx="12" fill="#393131" />
          <rect x="11" y="11" width="222" height="127" rx="4" fill="#fff8ed" />
          <path d="M23 23h127v67H23z" fill="#ff7945" />
          <path d="M32 78l31-39 21 25 16-18 38 32z" fill="#fab48e" />
          <circle cx="119" cy="40" r="8" fill="#fff8ed"/>
          <path d="M163 25h58m-58 12h48m-48 12h55m-55 12h29m-29 13h58" />
          <path d="M23 100h197v27H23z" fill="#ded5c6" />
          <path d="M45 103h64v9H45zm67 0h54v9h-54zm57 0h34v9h-34z" fill="#a9bbff" />
          <path d="M35 120h55m4 0h94m-57-25v35" />
          <circle cx="131" cy="95" r="3" fill="#ff7945" />
        </g>}
        {scenario === "photography" && <g transform="translate(92 84) rotate(-9)">
          <path d="M24 35h54l15-24h74l17 24h38a15 15 0 0 1 15 15v100a15 15 0 0 1-15 15H24a15 15 0 0 1-15-15V50a15 15 0 0 1 15-15z" fill="#29221F" />
          <path d="M19 27h54L88 3h74l17 24h38a15 15 0 0 1 15 15v100a15 15 0 0 1-15 15H19a15 15 0 0 1-15-15V42a15 15 0 0 1 15-15z" fill="#393131" />
          <path d="M5 54h226v77H5z" fill="#fbaf88" />
          <path d="M16 64h204v57H16z" fill="url(#ink-dots)" stroke="none" />
          <circle cx="125" cy="93" r="58" fill="#fff8ed" />
          <circle cx="125" cy="93" r="49" fill="#393131" />
          <circle cx="125" cy="93" r="36" fill="#a9bbff" />
          <circle cx="125" cy="93" r="24" fill="#575b91" />
          <path d="M105 80a23 23 0 0 1 25-11m13 31a22 22 0 0 1-8 11" stroke="#fff8ed" strokeWidth="4" />
          <path d="M21 41h23m150-2h19v10h-19z" fill="#ff7945" />
        </g>}
        <g transform="translate(331 227) rotate(-9)">
          <ellipse cx="4" cy="21" rx="32" ry="11" fill="#29221F" />
          <path d="M-29 10v8c0 7 14 12 30 12 17 0 30-5 30-12v-8" fill="#ff7945" />
          <ellipse cx="1" cy="10" rx="30" ry="12" fill="#ffd195" />
          <path d="M-21 10a22 6 0 1 0 44 0 22 6 0 1 0-44 0zm11 12v6m14-5v7m13-8v6M-4 11l9-4m-4 7 9-4" />
        </g>
        <g transform="translate(375 222) rotate(24)">
          <ellipse cx="2" cy="3" rx="28" ry="16" fill="#29221F" />
          <ellipse rx="28" ry="16" fill="#ff935f" />
          <ellipse rx="20" ry="10" fill="#ffd195" />
          <path d="M-6 1l9-5m-4 8 9-5" />
        </g>
      </g>
    </svg>
  );
}
