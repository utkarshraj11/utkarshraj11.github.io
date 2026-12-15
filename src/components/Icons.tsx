// Small authored icons, one stroke weight (1.3 on a 10-unit grid), drawn in currentColor.

export function Chevron({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M2 3.75 5 6.75 8 3.75" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Marks a link that leaves the site. */
export function OutArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
      <path d="M3 7 7 3M3.6 3H7v3.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Marks a download. */
export function DownArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
      <path d="M5 2v5.6M2.6 5.4 5 7.8l2.4-2.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Play the record. */
export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M3 2.2v5.6L7.8 5z" fill="currentColor" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

/** Lift the needle. */
export function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M3.3 2.4v5.2M6.7 2.4v5.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** "Back to" links. */
export function BackArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M8 5H2.4M4.6 2.6 2.2 5l2.4 2.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
