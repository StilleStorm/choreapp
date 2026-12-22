import { describe, expect, it } from 'vitest';
import { quietHoursForm } from './quietHours.js';

describe('quiet hours form', () => {
  it('shows the saved hours when they are on', () => {
    expect(quietHoursForm('21:30', '06:45')).toEqual({ enabled: true, from: '21:30', to: '06:45' });
  });
  it('off (same start and end) starts the fields at 22:00–07:00, so switching on can be saved', () => {
    expect(quietHoursForm('00:00', '00:00')).toEqual({ enabled: false, from: '22:00', to: '07:00' });
    expect(quietHoursForm('08:00', '08:00')).toEqual({ enabled: false, from: '22:00', to: '07:00' });
  });
});
