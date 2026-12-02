// The Kids Learning Hub logo: a six-band rainbow rising from two clouds, with a sparkle, on the app's pink.
// Plain SVG shapes only (no filters, text or masks) so Satori (icons, share image) and the browser draw it the same.

const BANDS = ["#ff6b6b", "#ff9f43", "#ffd93d", "#6bcb77", "#4d96ff", "#9b51e0"];
const CX = 256;
const CY = 348;
const OUTER = 166;
const BAND = 22;

const arc = (r: number) => `M ${CX - r} ${CY} A ${r} ${r} 0 0 1 ${CX + r} ${CY}`;

// Called as a function, not rendered as <Cloud />: Satori only accepts plain elements inside an <svg>.
const cloud = (x: number) => {
  return (
    <g key={x} fill="#ffffff" stroke="#e4d9f2" strokeWidth={5}>
      <circle cx={x - 30} cy={CY + 4} r={30} />
      <circle cx={x + 30} cy={CY + 4} r={30} />
      <circle cx={x} cy={CY - 14} r={38} />
      {/* cover the inner outlines so the cloud reads as one shape */}
      <rect x={x - 34} y={CY - 6} width={68} height={38} fill="#ffffff" stroke="none" />
      <circle cx={x} cy={CY - 14} r={36} fill="#ffffff" stroke="none" />
      <circle cx={x - 30} cy={CY + 4} r={28} fill="#ffffff" stroke="none" />
      <circle cx={x + 30} cy={CY + 4} r={28} fill="#ffffff" stroke="none" />
    </g>
  );
};

const sparkle = (x: number, y: number, s: number) =>
  `M ${x} ${y - s} Q ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`;

/**
 * `size` is the pixel size; `rounded` rounds the corners (the in-app logo; OS icons are masked by the system instead);
 * `inset` shrinks the artwork towards the middle so a maskable icon keeps it inside the safe zone.
 */
export function LogoMark({ size, rounded = false, inset = 0 }: { size: number; rounded?: boolean; inset?: number }) {
  const k = 1 - (inset * 2) / size;
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <rect width={512} height={512} rx={rounded ? 112 : 0} fill="#ff6fa5" />
      <g transform={`translate(${256 * (1 - k)} ${256 * (1 - k)}) scale(${k})`}>
        <circle cx={256} cy={256} r={222} fill="#fffaf0" />
        {BANDS.map((c, i) => (
          <path key={c} d={arc(OUTER - i * BAND)} fill="none" stroke={c} strokeWidth={BAND + 1} />
        ))}
        {cloud(CX - OUTER + 40)}
        {cloud(CX + OUTER - 40)}
        <path d={sparkle(372, 148, 34)} fill="#ffd93d" stroke="#f0b400" strokeWidth={4} strokeLinejoin="round" />
        <path d={sparkle(142, 176, 18)} fill="#ffd93d" stroke="#f0b400" strokeWidth={3} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Kept for the icon routes: the logo at `size`, with `padding` of safe zone around the artwork for maskable icons. */
export function BrandMark({ size, padding = 0 }: { size: number; padding?: number }) {
  return <LogoMark size={size} inset={padding} />;
}
