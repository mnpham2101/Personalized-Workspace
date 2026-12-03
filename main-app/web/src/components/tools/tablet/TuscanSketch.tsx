import styles from './TabletContent.module.css';

/** Pencil line-art of a Tuscan hill town: rolling hills, cypresses and a small villa. Stroke only. */
export function TuscanSketch() {
  return (
    <svg className={styles.sketchArt} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Sky: low sun and a couple of birds */}
        <path d="M318 62a16 16 0 1 0 0.1 0" strokeWidth="1" opacity="0.55" />
        <path d="M250 48q5-5 10 0q5-5 10 0M282 36q4-4 8 0q4-4 8 0" strokeWidth="1" />

        {/* Far ridge */}
        <path d="M6 132c30-10 52-14 80-10s44 8 70 2 50-16 82-14 52 12 80 8 44-6 76-4" strokeWidth="1" opacity="0.6" />

        {/* Hill town: walls, houses, bell tower, dome */}
        <path d="M128 118c14-22 40-32 64-32s44 10 58 30" strokeWidth="1.4" />
        <path d="M148 104v-14h14v14M162 98v-12h12v18M176 92v-10l8-6 8 6v10M196 92v-8h16v14M212 100v-10h12v14" strokeWidth="1.1" />
        <path d="M184 76v-34l4-6 4 6v34M184 50h8M186 44h4" strokeWidth="1.2" />
        <path d="M216 90q8-14 16 0" strokeWidth="1.1" />
        <path d="M150 96h2M166 92h2M200 90h2M216 96h2M188 60v4" strokeWidth="1.6" />

        {/* Middle hill with vineyard rows */}
        <path d="M0 176c38-22 84-40 132-42s82 10 118 24 82 18 150 6" strokeWidth="1.5" />
        <path d="M40 168l40 16M60 160l44 18M84 152l44 20M110 146l44 22M140 142l40 22" strokeWidth="0.8" opacity="0.65" />

        {/* Villa */}
        <path d="M262 160v-22h40v22M258 140l24-14 24 14M302 148h14v12M300 140l9-6 9 6" strokeWidth="1.3" />
        <path d="M270 160v-10h6v10M286 146h6v6h-6zM306 152h4v4h-4z" strokeWidth="1" />

        {/* Cypress trees: tall flame shapes with inner hatching */}
        <path d="M232 168c-6-14-6-34 0-54 6 20 6 40 0 54zM232 132l-2 6M232 146l2 6" strokeWidth="1.2" />
        <path d="M246 166c-5-12-5-28 0-44 5 16 5 32 0 44z" strokeWidth="1.2" />
        <path d="M330 162c-5-12-5-30 0-46 5 16 5 34 0 46zM330 136l-2 5" strokeWidth="1.2" />
        <path d="M344 160c-4-10-4-24 0-36 4 12 4 26 0 36z" strokeWidth="1.1" />

        {/* Winding road from foreground up to the villa */}
        <path d="M150 300c14-40 70-52 92-76s30-44 38-64M178 300c16-36 78-48 98-72s26-46 30-68" strokeWidth="1.2" />

        {/* Foreground row of cypresses along the road */}
        <path d="M92 262c-8-20-8-50 0-80 8 30 8 60 0 80zM92 210l-3 8M92 232l3 6" strokeWidth="1.4" />
        <path d="M112 256c-7-18-7-44 0-70 7 26 7 52 0 70z" strokeWidth="1.3" />
        <path d="M352 250c-8-20-8-48 0-76 8 28 8 56 0 76zM352 204l3 6" strokeWidth="1.4" />

        {/* Foreground hill and grass hatching */}
        <path d="M0 236c50-16 108-20 160-12s118 8 240-14" strokeWidth="1.6" />
        <path d="M20 262l6-10M34 266l5-12M210 262l4-10M230 270l6-12M290 258l4-10M380 262l5-12" strokeWidth="0.9" opacity="0.7" />
      </g>
    </svg>
  );
}
