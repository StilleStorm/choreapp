/**
 * Quiet hours in the parent's settings. The server stores "off" as the same
 * start and end ('00:00'–'00:00'), so after switching them off and opening the
 * settings again, the switch would come back on with 00:00–00:00, which can't
 * be saved. Off starts the fields at the usual 22:00–07:00 instead (the
 * family's default since 0001).
 */
export const QUIET_DEFAULT = { from: '22:00', to: '07:00' } as const;

export function quietHoursForm(quietFrom: string, quietTo: string): { enabled: boolean; from: string; to: string } {
  const enabled = quietFrom !== quietTo;
  return enabled ? { enabled, from: quietFrom, to: quietTo } : { enabled, from: QUIET_DEFAULT.from, to: QUIET_DEFAULT.to };
}
