export function DharmachakraIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="2" />
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 5"
        opacity="0.55"
      />
      <circle
        cx="32"
        cy="32"
        r="20"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.7"
      />
      {Array.from({ length: 8 }).map((_, index) => (
        <line
          key={index}
          x1="32"
          y1="9.5"
          x2="32"
          y2="27"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${index * 45} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="4.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function MandalaPattern({ className = "" }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="120" cy="120" r="114" strokeWidth="1" />
      <circle
        cx="120"
        cy="120"
        r="106"
        strokeWidth="1"
        strokeDasharray="2 8"
        opacity="0.7"
      />
      <circle cx="120" cy="120" r="92" strokeWidth="1.2" opacity="0.8" />
      <circle
        cx="120"
        cy="120"
        r="74"
        strokeWidth="1"
        strokeDasharray="1 6"
        opacity="0.7"
      />
      <circle cx="120" cy="120" r="52" strokeWidth="1.3" />
      <circle cx="120" cy="120" r="20" strokeWidth="1.4" />
      <circle cx="120" cy="120" r="6" strokeWidth="1.6" />

      {Array.from({ length: 24 }).map((_, index) => (
        <line
          key={`spoke-${index}`}
          x1="120"
          y1="14"
          x2="120"
          y2="30"
          strokeWidth="1.3"
          strokeLinecap="round"
          transform={`rotate(${index * 15} 120 120)`}
        />
      ))}

      {Array.from({ length: 12 }).map((_, index) => (
        <line
          key={`ray-${index}`}
          x1="120"
          y1="38"
          x2="120"
          y2="52"
          strokeWidth="1"
          opacity="0.65"
          transform={`rotate(${index * 30 + 15} 120 120)`}
        />
      ))}

      {Array.from({ length: 8 }).map((_, index) => (
        <g key={`petal-${index}`} transform={`rotate(${index * 45} 120 120)`}>
          <path
            d="M120 66 C132 82 132 96 120 108 C108 96 108 82 120 66Z"
            strokeWidth="1.2"
            opacity="0.85"
          />
          <circle cx="120" cy="58" r="2.2" strokeWidth="1" />
        </g>
      ))}

      {Array.from({ length: 16 }).map((_, index) => (
        <circle
          key={`bead-${index}`}
          cx="120"
          cy="28"
          r="2"
          strokeWidth="1"
          opacity="0.7"
          transform={`rotate(${index * 22.5} 120 120)`}
        />
      ))}
    </svg>
  );
}

export function ConceptMapIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="5" r="2.6" />
      <circle cx="5" cy="18" r="2.6" />
      <circle cx="19" cy="18" r="2.6" />
      <circle cx="12" cy="12.5" r="1.7" />
      <path d="M10.9 7.3 6.1 15.7M13.1 7.3l4.8 8.4M7.5 18h9M12 8v3" />
    </svg>
  );
}

export function SearchIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4 4" />
    </svg>
  );
}

export function CloseIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

export function PlayIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8 5.8c0-1.2 1.3-1.9 2.3-1.2l8 5.3c.9.6.9 2 0 2.6l-8 5.3c-1 .7-2.3 0-2.3-1.2V5.8Z" />
    </svg>
  );
}

export function PauseIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  );
}

export function ResetIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7" />
      <path d="M4.5 4.5V9H9" />
    </svg>
  );
}

export function LotusIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 19c-4.2 0-7.2-2.1-8.5-5.4 1.7-.5 3.3-.4 4.7.2-.8-2.5-.4-4.8 1.2-6.8 1.9 1.5 2.9 3.4 3 5.6.9-2 1.4-4 1.6-6 2 1.4 3.2 3.3 3.4 5.6 1.2-1.2 2.6-1.7 4.1-1.4-.2 3-2.2 5.4-5.1 6.8" />
      <path d="M7 19.5h10" />
    </svg>
  );
}
