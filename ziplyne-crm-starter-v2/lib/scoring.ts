export function computeScores(input: {
  employeeRange?: string | null;
  industry?: string | null;
  abm?: boolean;
  pagesViewed?: number;
  intentScore?: number;
  highValuePageHit?: boolean;
}) {
  const fit =
    (input.abm ? 20 : 0) +
    ((input.employeeRange?.includes('1000') ? 15 : 0)) +
    ((input.industry ? 10 : 0)) + 5;

  const intent =
    Math.min(input.intentScore ?? 0, 50) * 0.6 +
    Math.min(input.pagesViewed ?? 0, 10) * 2 +
    (input.highValuePageHit ? 8 : 0);

  const fitScore = Math.min(Math.round(fit), 50);
  const intentScore = Math.min(Math.round(intent), 50);
  const leadScore = fitScore + intentScore;
  let band: 'Hot' | 'Warm' | 'Cold' = 'Cold';
  if (leadScore >= 70) band = 'Hot';
  else if (leadScore >= 40) band = 'Warm';

  return { fitScore, intentScore, leadScore, band };
}
