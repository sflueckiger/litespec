import { describe, it, expect } from 'vitest';
import { waveGroups } from '../../src/core/wave-groups.js';
import type { WorkEntry } from '../../src/core/discover.js';

function makeEntry(id: string, deps?: string[]): WorkEntry {
  return {
    fm: {
      id,
      title: id,
      type: 'feature',
      status: 'briefed',
      apps: [],
      desc: '',
      deps,
    },
    location: `/fake/${id}`,
    layer: 'wip',
  };
}

describe('waveGroups', () => {
  it('returns [] for an empty children list', () => {
    expect(waveGroups([])).toEqual([]);
  });

  it('puts all independent children in wave 0', () => {
    const children = [makeEntry('a'), makeEntry('b'), makeEntry('c')];
    const waves = waveGroups(children);
    expect(waves).toHaveLength(1);
    expect(waves[0].sort()).toEqual(['a', 'b', 'c']);
  });

  it('produces one wave per level for a linear chain A→B→C', () => {
    const children = [
      makeEntry('a'),
      makeEntry('b', ['a']),
      makeEntry('c', ['b']),
    ];
    const waves = waveGroups(children);
    expect(waves).toHaveLength(3);
    expect(waves[0]).toEqual(['a']);
    expect(waves[1]).toEqual(['b']);
    expect(waves[2]).toEqual(['c']);
  });

  it('produces 3 waves for a diamond A→B, A→C, B→D, C→D', () => {
    const children = [
      makeEntry('a'),
      makeEntry('b', ['a']),
      makeEntry('c', ['a']),
      makeEntry('d', ['b', 'c']),
    ];
    const waves = waveGroups(children);
    expect(waves).toHaveLength(3);
    expect(waves[0]).toEqual(['a']);
    expect(waves[1].sort()).toEqual(['b', 'c']);
    expect(waves[2]).toEqual(['d']);
  });

  it('throws "Dependency cycle detected" on a cycle', () => {
    const children = [makeEntry('a', ['b']), makeEntry('b', ['a'])];
    expect(() => waveGroups(children)).toThrow(/Dependency cycle detected/);
  });
});
