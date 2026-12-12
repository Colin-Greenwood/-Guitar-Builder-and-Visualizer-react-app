
function GuitarPreview({ body, finish, pickups, neck, hardware }) {
  const finishColors = {
    Black: "#202024",
    "Arctic White": "#e9e7df",
    "Ocean Blue": "#245b9b",
    "Candy Apple Red": "#a51f2d",
    "Surf Green": "#75a99b",
  };

  const neckColors = {
    "Maple Neck": "#d6a96c",
    "Rosewood Neck": "#583a2d",
    "Roasted Maple Neck": "#986b43",
  };

  const hardwareColors = {
    "Chrome Hardware": "#c6cbd2",
    "Black Hardware": "#292929",
    "Gold Hardware": "#d5a83e",
  };

  const bodyPaths = {
    Stratocaster:
      "M155 300 C125 300 110 325 118 350 L130 390 C105 420 120 465 155 470 L180 465 L205 470 C240 465 255 420 230 390 L242 350 C250 325 235 300 205 300 L190 315 L170 315 Z",
    Telecaster:
      "M145 305 L215 305 L245 340 L235 450 L215 470 L145 470 L125 450 L115 340 Z",
    "Les Paul":
      "M145 300 C120 300 110 330 120 355 L135 385 L120 430 Q125 470 160 470 L200 470 Q235 470 240 430 L225 385 L240 355 C250 330 240 300 215 300 L195 320 L165 320 Z",
    Explorer:
      "M145 300 L180 330 L215 300 L235 350 L225 390 L255 455 L205 440 L180 470 L155 440 L105 455 L135 390 L125 350 Z",
  };

  const bodyColor = finishColors[finish] || "#202024";
  const fretboardColor = neckColors[neck] || "#d6a96c";
  const metalColor = hardwareColors[hardware] || "#c6cbd2";

  const pickupPositions =
    pickups === "Three Single-Coils"
      ? [345, 380, 415]
      : pickups === "H-S-S Setup"
        ? [345, 380, 415]
        : [355, 405];

  return (
    <div className="live-guitar-preview">
      <svg
        viewBox="0 0 360 500"
        role="img"
        aria-label={`${body} guitar with ${finish} finish, ${pickups}, ${neck}, and ${hardware}`}
      >
        <defs>
          <linearGradient id="guitarBodyShade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".3" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity=".4" />
          </linearGradient>
        </defs>

        {/* Neck */}
        <path
          d="M164 55 L196 55 L202 335 L158 335 Z"
          fill={fretboardColor}
          stroke="#33251c"
          strokeWidth="3"
        />

        {/* Headstock */}
        <path
          d="M164 55 L155 20 L180 5 L205 20 L196 55 Z"
          fill={fretboardColor}
          stroke="#33251c"
          strokeWidth="3"
        />

        {/* Tuning machines */}
        {[25, 38, 51].map((y) => (
          <g key={y} fill={metalColor}>
            <circle cx="153" cy={y} r="4" />
            <circle cx="207" cy={y} r="4" />
          </g>
        ))}

        {/* Frets */}
        {Array.from({ length: 17 }, (_, i) => (
          <line
            key={i}
            x1={160 + i * 0.1}
            x2={200 - i * 0.1}
            y1={75 + i * 14}
            y2={75 + i * 14}
            stroke="#d6d2c8"
            strokeWidth="1.5"
          />
        ))}

        {/* Guitar body */}
        <path
          d={bodyPaths[body] || bodyPaths.Stratocaster}
          fill={bodyColor}
          stroke="#090909"
          strokeWidth="5"
        />

        {/* Body shading */}
        <path
          d={bodyPaths[body] || bodyPaths.Stratocaster}
          fill="url(#guitarBodyShade)"
        />

        {/* Pickguard */}
        <path
          d="M150 330 L210 330 L222 375 L180 405 L138 375 Z"
          fill="#dedbd0"
          stroke="#777"
          strokeWidth="2"
        />

        {/* Pickups */}
        {pickupPositions.map((y, i) => {
          const width =
            pickups === "Three Single-Coils" ? 34 : 43;

          return (
            <g key={`${y}-${i}`}>
              <rect
                x={180 - width / 2}
                y={y}
                width={width}
                height="12"
                rx="3"
                fill={metalColor}
                stroke="#333"
                strokeWidth="2"
              />
              {[0, 1, 2, 3, 4].map((dot) => (
                <circle
                  key={dot}
                  cx={180 - width / 2 + 5 + dot * ((width - 10) / 4)}
                  cy={y + 6}
                  r="1.5"
                  fill="#333"
                />
              ))}
            </g>
          );
        })}

        {/* Bridge */}
        <rect
          x="157"
          y="435"
          width="46"
          height="9"
          rx="2"
          fill={metalColor}
          stroke="#333"
          strokeWidth="2"
        />

        {/* Strings */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line
            key={i}
            x1={171 + i * 3.6}
            x2={171 + i * 3.6}
            y1="35"
            y2="440"
            stroke="#e4e0d8"
            strokeWidth=".8"
            opacity=".8"
          />
        ))}

        {/* Control knobs */}
        {[215, 230].map((y, i) => (
          <circle
            key={i}
            cx={215 + i * 9}
            cy={y + 190}
            r="7"
            fill={metalColor}
            stroke="#333"
            strokeWidth="2"
          />
        ))}

        {/* Hardware accents */}
        <path
          d="M166 440 L194 440"
          stroke={metalColor}
          strokeWidth="3"
        />
      </svg>

      <div className="live-preview-label">
        <strong>{body}</strong>
        <span>{finish} · {pickups}</span>
      </div>
    </div>
  );
}

export default GuitarPreview;
