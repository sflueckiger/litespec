import { describe, it, expect } from 'vitest';
import { IMPACT_BODY } from '../../src/core/templates.js';

describe('IMPACT_BODY template', () => {
  it('scaffolds all four impact sections, including Conventions followed', () => {
    // Drift guard: :next asks authors to record a "Conventions followed" note and
    // :check #2 enforces it, so the scaffold must prompt for it.
    for (const heading of ['## How', '## How not', '## Conventions followed', '## Files to touch']) {
      expect(IMPACT_BODY).toContain(heading);
    }
  });
});
