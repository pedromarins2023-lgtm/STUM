import { describe, expect, it } from 'vitest';
import { obterIniciais } from './iniciais-nome';

describe('obterIniciais', () => {
  it('combines the initials of the first and last names', () => {
    expect(obterIniciais('  Ana   Maria Silva  ')).toBe('AS');
  });

  it('uses the single initial when there is only one name', () => {
    expect(obterIniciais('pedro')).toBe('P');
  });

  it('returns a placeholder for a missing name', () => {
    expect(obterIniciais('   ')).toBe('?');
  });
});
