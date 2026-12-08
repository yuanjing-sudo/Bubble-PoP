import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createFreshPlayerStats,
  loadPlayerStats,
  purchaseCosmetic,
  purchasePowerUpPack,
  resetPlayerStats,
  savePlayerStats,
  SHOP_ITEMS
} from './storage';
import { CHALLENGE_LEVELS } from './levelsData';

const values = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, String(value)),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear()
  }
});

describe('player save data', () => {
  beforeEach(() => values.clear());

  it('creates independent fresh defaults', () => {
    const first = createFreshPlayerStats();
    const second = createFreshPlayerStats();
    first.unlockedSkins.push('unexpected');
    first.powerUps.vacuum = 99;
    assert.equal(second.unlockedSkins.includes('unexpected'), false);
    assert.equal(second.powerUps.vacuum, 3);
    assert.equal(first.coins, 150);
  });

  it('returns defaults when no save exists', () => {
    assert.deepEqual(loadPlayerStats(), createFreshPlayerStats());
  });

  it('saves and reloads player progress', () => {
    const stats = createFreshPlayerStats();
    stats.coins = 875;
    stats.highestScore = 4200;
    savePlayerStats(stats);
    const loaded = loadPlayerStats();
    assert.equal(loaded.coins, 875);
    assert.equal(loaded.highestScore, 4200);
  });

  it('recovers safely from malformed JSON', () => {
    values.set('pop_the_bubbles_save_v1', '{not valid json');
    assert.deepEqual(loadPlayerStats(), createFreshPlayerStats());
  });

  it('sanitizes invalid numbers, cosmetics and power-up counts', () => {
    values.set('pop_the_bubbles_save_v1', JSON.stringify({
      coins: -500,
      level: 0,
      xp: 'lots',
      unlockedSkins: ['skin_neon', 'not-a-skin', 'skin_neon'],
      currentSkin: 'skin_crystal',
      powerUps: { vacuum: -4, megaPop: 8, slowMotion: Infinity, colorBlast: 'many' }
    }));
    const loaded = loadPlayerStats();
    assert.equal(loaded.coins, 0);
    assert.equal(loaded.level, 1);
    assert.equal(loaded.xp, 0);
    assert.deepEqual(loaded.unlockedSkins, ['skin_neon']);
    assert.equal(loaded.currentSkin, 'skin_classic');
    assert.equal(loaded.powerUps.vacuum, 0);
    assert.equal(loaded.powerUps.megaPop, 8);
    assert.equal(loaded.powerUps.slowMotion, 2);
    assert.equal(loaded.powerUps.colorBlast, 1);
  });

  it('resets only the game save and preserves unrelated local storage', () => {
    values.set('pop_the_bubbles_save_v1', JSON.stringify({ coins: 999 }));
    values.set('another-app-setting', 'keep-me');
    const fresh = resetPlayerStats();
    assert.equal(fresh.coins, 150);
    assert.equal(values.has('pop_the_bubbles_save_v1'), false);
    assert.equal(values.get('another-app-setting'), 'keep-me');
  });
});

describe('shop transactions', () => {
  it('charges once and equips a newly purchased cosmetic', () => {
    const stats = { ...createFreshPlayerStats(), coins: 1000 };
    const updated = purchaseCosmetic(stats, 'skin_neon');
    assert.ok(updated);
    assert.equal(updated.coins, 1000 - SHOP_ITEMS.find(item => item.id === 'skin_neon')!.price);
    assert.equal(updated.currentSkin, 'skin_neon');
    assert.equal(updated.unlockedSkins.includes('skin_neon'), true);
    assert.equal(stats.coins, 1000);
  });

  it('equips an owned cosmetic without charging again', () => {
    const stats = createFreshPlayerStats();
    const owned = { ...stats, coins: 77, unlockedSkins: ['skin_classic', 'skin_neon'] };
    const updated = purchaseCosmetic(owned, 'skin_neon');
    assert.ok(updated);
    assert.equal(updated.coins, 77);
    assert.equal(updated.currentSkin, 'skin_neon');
  });

  it('rejects unknown cosmetics and unaffordable purchases', () => {
    const stats = createFreshPlayerStats();
    assert.equal(purchaseCosmetic(stats, 'not-real'), null);
    assert.equal(purchaseCosmetic({ ...stats, coins: 0 }, 'skin_neon'), null);
  });

  it('adds a valid power-up pack without mutating the original save', () => {
    const stats = createFreshPlayerStats();
    const updated = purchasePowerUpPack(stats, 'vacuum', 50, 4);
    assert.ok(updated);
    assert.equal(updated.coins, 100);
    assert.equal(updated.powerUps.vacuum, 7);
    assert.equal(stats.powerUps.vacuum, 3);
  });

  it('rejects invalid power-up types, prices, quantities and insufficient funds', () => {
    const stats = createFreshPlayerStats();
    assert.equal(purchasePowerUpPack(stats, 'invalid' as never, 10), null);
    assert.equal(purchasePowerUpPack(stats, 'vacuum', -1), null);
    assert.equal(purchasePowerUpPack(stats, 'vacuum', 10, 0), null);
    assert.equal(purchasePowerUpPack({ ...stats, coins: 0 }, 'vacuum', 10), null);
  });
});

describe('challenge definitions', () => {
  it('contains 30 uniquely identified challenges with valid targets and time limits', () => {
    assert.equal(CHALLENGE_LEVELS.length, 30);
    assert.equal(new Set(CHALLENGE_LEVELS.map(level => level.id)).size, 30);
    for (const level of CHALLENGE_LEVELS) {
      assert.ok(level.targetValue > 0, `Level ${level.id} must have a positive target`);
      assert.ok((level.timeLimit ?? 0) > 0, `Level ${level.id} must have a time limit`);
    }
  });

  it('keeps challenge level 2 configured as a timed three-chain objective', () => {
    const level = CHALLENGE_LEVELS.find(candidate => candidate.id === 2);
    assert.ok(level);
    assert.equal(level.objectiveType, 'chains_count');
    assert.equal(level.targetValue, 3);
    assert.equal(level.timeLimit, 60);
  });
});
