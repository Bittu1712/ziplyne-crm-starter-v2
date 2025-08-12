export function routeOwner(input: {
  domain?: string | null;
  country?: string | null;
  landingPage?: string | null;
  abmOwner?: string | null;
}) {
  if (input.abmOwner) return input.abmOwner;
  if (input.country && ['DE','FR','GB','NL'].includes(input.country)) return 'queue-emea';
  if (input.landingPage?.includes('/workday')) return 'queue-dap';
  return 'queue-sdr';
}
