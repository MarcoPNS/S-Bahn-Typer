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
  const percentage = Math.min(speed / maxSpeed, 1);
  const needleAngle = -90 + percentage * 180;

  return (
    <div className="speed-gauge flex flex-col items-center">
      <svg viewBox="0 0 100 55" className="w-32 h-16">
        <path
          className="gauge-track"
          d="M8 48A42 42 0 0 1 92 48"
          fill="none"
          stroke="#e5e5e5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          className="gauge-value"
          d="M8 48A42 42 0 0 1 92 48"
          fill="none"
          stroke="#00843D"
          strokeWidth="6"
          strokeLinecap="round"
          pathLength="100"
          style={{
            strokeDasharray: `${percentage * 100}px, 100px`,
            transition: 'stroke-dasharray 0.3s ease-out',
          }}
        />
        <g
          className="gauge-needle"
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: '50px 48px',
            transition: 'transform 0.3s ease-out',
          }}
        >
          <line
            x1="50"
            y1="48"
            x2="50"
            y2="16"
            stroke="#A5352B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="50" cy="48" r="4" fill="#333" />
        </g>
      </svg>
      <div className="text-center -mt-1">
        <span className="text-2xl font-bold tabular-nums">{speed}</span>
        <span className="text-xs text-zinc-500 ml-1">{unit}</span>
      </div>
    </div>
  );
}
