interface TrainProps {
  x: number;
  y: number;
  angle: number;
  color: string;
}

export function Train({ x, y, angle, color }: TrainProps) {
  return (
    <g
      className="map-train"
      aria-hidden="true"
      transform={`translate(${x} ${y}) rotate(${angle}) scale(0.9)`}
    >
      <rect
        className="train-body"
        x="-22"
        y="-14"
        width="44"
        height="28"
        rx="10"
        fill={color}
        stroke="#333"
        strokeWidth="1.5"
      />
      <rect
        className="train-roof"
        x="-15"
        y="-12"
        width="27"
        height="4"
        rx="2"
        fill="#555"
      />
      <rect
        className="train-face"
        x="8"
        y="-10"
        width="11"
        height="20"
        rx="5"
        fill="#fff"
        stroke="#333"
        strokeWidth="1"
      />
      <circle className="train-eye" cx="15" cy="-5" r="1.6" fill="#333" />
      <circle className="train-eye" cx="15" cy="5" r="1.6" fill="#333" />
      <path
        className="train-smile"
        d="M17-2 Q20 0 17 2"
        fill="none"
        stroke="#333"
        strokeWidth="1"
      />
      <rect
        className="train-window"
        x="-15"
        y="-8"
        width="8"
        height="7"
        rx="2"
        fill="#87CEEB"
        stroke="#333"
        strokeWidth="0.5"
      />
      <rect
        className="train-window"
        x="-4"
        y="-8"
        width="8"
        height="7"
        rx="2"
        fill="#87CEEB"
        stroke="#333"
        strokeWidth="0.5"
      />
      <rect
        className="train-door"
        x="-12"
        y="3"
        width="15"
        height="8"
        rx="2"
        fill="#666"
        stroke="#333"
        strokeWidth="0.5"
      />
      <circle
        className="train-wheel"
        cx="-12"
        cy="14"
        r="3"
        fill="#333"
        stroke="#555"
        strokeWidth="1"
      />
      <circle
        className="train-wheel"
        cx="12"
        cy="14"
        r="3"
        fill="#333"
        stroke="#555"
        strokeWidth="1"
      />
    </g>
  );
}
