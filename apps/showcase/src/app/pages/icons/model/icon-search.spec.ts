import { describe, it, expect } from 'vitest';

import { normalizeIconText, matchesIconQuery } from './icon-search';

const bookmark = {
  name: 'bookmark',
  keywords: ['save', 'favorite', 'salvar', 'favorito'],
  aliases: [],
};

describe('icon-search', () => {
  it('should match by exact name', () => {
    expect(matchesIconQuery(bookmark, 'bookmark')).toBe(true);
  });

  it('should match by keyword in another language', () => {
    expect(matchesIconQuery(bookmark, 'save')).toBe(true);
    expect(matchesIconQuery(bookmark, 'salvar')).toBe(true);
  });

  it('should match case-insensitively', () => {
    expect(matchesIconQuery(bookmark, 'SAVE')).toBe(true);
  });

  it('should match ignoring accents', () => {
    expect(normalizeIconText('notificação')).toBe('notificacao');
    expect(
      matchesIconQuery(
        { name: 'notification', keywords: ['notificação'], aliases: [] },
        'notificacao',
      ),
    ).toBe(true);
  });

  it('should match partial terms', () => {
    expect(matchesIconQuery(bookmark, 'mark')).toBe(true);
  });

  it('should return true for empty query', () => {
    expect(matchesIconQuery(bookmark, '  ')).toBe(true);
  });

  it('should reject unrelated queries', () => {
    expect(matchesIconQuery(bookmark, 'truck')).toBe(false);
  });

  it('should require every term to match (multi-term AND)', () => {
    expect(matchesIconQuery(bookmark, 'save favorite')).toBe(true);
    expect(matchesIconQuery(bookmark, 'salvar favorito')).toBe(true);
    expect(matchesIconQuery(bookmark, 'save truck')).toBe(false);
    expect(matchesIconQuery(bookmark, 'bookmark truck')).toBe(false);
  });

  it('should match trilingual heart terms ignoring case and accents', () => {
    const heart = {
      name: 'heart',
      keywords: [
        'like',
        'love',
        'favorite',
        'coração',
        'curtir',
        'amor',
        'corazón',
        'gustar',
      ],
      aliases: [],
    };
    expect(matchesIconQuery(heart, 'coracao')).toBe(true);
    expect(matchesIconQuery(heart, 'coração')).toBe(true);
    expect(matchesIconQuery(heart, 'CORAÇÃO')).toBe(true);
    expect(matchesIconQuery(heart, 'corazon')).toBe(true);
    expect(matchesIconQuery(heart, 'corazón')).toBe(true);
    expect(matchesIconQuery(heart, 'Corazón')).toBe(true);
    expect(matchesIconQuery(heart, 'cora')).toBe(true);
    expect(matchesIconQuery(heart, 'heart amor')).toBe(true);
    expect(matchesIconQuery(heart, 'heart truck')).toBe(false);
  });
});
