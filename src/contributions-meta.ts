/** Shape of `virtual:contributions` (build/contributions-plugin.ts). */
export interface ContributionDay { date: string; count: number; level: number }

export interface Contributions {
  user: string;
  /** First and last day shown, YYYY-MM-DD. */
  start: string;
  end: string;
  total: number;
  /** Weekday of `start` (0 = Sunday): empty cells before it in the first week column. */
  pad: number;
  days: ContributionDay[];
}
