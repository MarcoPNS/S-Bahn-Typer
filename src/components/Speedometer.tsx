interface SpeedometerProps {
  speed: number;
  maxSpeed?: number;
  unit?: string;
}

export function Speedometer({
  speed,
  maxSpeed = 200,
  unit = 'km/h',
}: SpeedometerProps) {
  const safeMax = maxSpeed > 0 ? maxSpeed : 200;
  const percentage = Math.min(Math.max(speed, 0) / safeMax, 1);
  const needleAngle = -90 + percentage * 180;

  return (
    <div className="speed-gauge flex flex-col items-center">
      <svg
        viewBox="0 0 100 55"
        className="w-24 h-12 sm:w-32 sm:h-16"
        role="img"
        aria-label={`Speed ${speed} ${unit}`}
      >
        <path
          className="gauge-track"
          d="M8 48A42 42 0 0 1 92 48"
          fill="none"
          stroke="#e5e5e5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* The value arc is drawn at full length and revealed by a clipping
            rect whose width is driven by React state — an attribute change
            rather than a layout-animating property. */}
        <clipPath id="gauge-value-clip">
          <rect x="0" y="0" width={percentage * 100} height="55" />
        </clipPath>
        <path
          className="gauge-value"
          d="M8 48A42 42 0 0 1 92 48"
          fill="none"
          stroke="#00843D"
          strokeWidth="6"
          strokeLinecap="round"
          clipPath="url(#gauge-value-clip)"
        />
        {/* The needle pivots around the gauge's base at (50, 48); the group is
            translated there so `transform-origin: center` lands on the pivot. */}
        <g transform="translate(50 48)">
          <g
            className="gauge-needle"
            style={{
              transform: `rotate(${needleAngle}deg)`,
              transformOrigin: '0px 0px',
              transition: 'transform 0.3s ease-out',
            }}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-32"
              stroke="#A5352B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="4" fill="#333" />
          </g>
        </g>
      </svg>
      <div className="text-center -mt-1" aria-live="polite" aria-atomic="true">
        <span className="text-2xl font-bold tabular-nums">{speed}</span>
        <span className="text-xs text-zinc-500 ml-1">{unit}</span>
      </div>
    </div>
  );
}
