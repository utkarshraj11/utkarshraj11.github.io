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

/** GitHub's own mark (the octicon), filled; for the contribution graph's caption. */
export function GitHubMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}
