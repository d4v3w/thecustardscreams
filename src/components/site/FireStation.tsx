const FLOORS = [0, 1, 2, 3, 4];
const WINDOWS = [0, 1, 2];

/** The far layer of the HQ scene: a five-floor fire station in square pixels. */
export function FireStation() {
  return (
    <svg
      className="tcs-station"
      viewBox="0 0 64 96"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
    >
      <path fill="#b00000" d="M8 20h48v76H8z" />
      <path fill="#f4ecd8" d="M6 16h52v4H6zM10 12h6v4h-6zM48 12h6v4h-6z" />
      {FLOORS.map((floor) => (
        <g key={floor} transform={`translate(0 ${22 + floor * 14})`}>
          <path fill="#000" opacity="0.35" d="M8 11h48v2H8z" />
          {WINDOWS.map((window) => (
            <path
              key={window}
              fill={(floor + window) % 3 ? "#fbbf24" : "#000"}
              d={`M${13 + window * 15} 2h8v7h-8z`}
            />
          ))}
        </g>
      ))}
      <path fill="#f4ecd8" d="M31 22h2v74h-2z" />
    </svg>
  );
}
