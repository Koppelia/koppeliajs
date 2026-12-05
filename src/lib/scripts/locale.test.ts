import { describe, expect, it, vi } from 'vitest';
import { checkSources, loadSources } from '@koppelia/i18n-tools';
import { resolve } from 'node:path';
import { parseLocales, switchToSessionLocale } from './locale.js';

function memoryStorage() {
	const values = new Map<string, string>();
	return {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => void values.set(key, value),
		removeItem: (key: string) => void values.delete(key)
	};
}

describe('session languages', () => {
	it('keeps the languages the console sent, in order', () => {
		expect(parseLocales(['fr-CA', 'en-CA'])).toEqual(['fr-CA', 'en-CA']);
	});

	it('falls back on French for France when the answer is unusable', () => {
		expect(parseLocales(null)).toEqual(['fr-FR']);
		expect(parseLocales([])).toEqual(['fr-FR']);
		expect(parseLocales([3, ''])).toEqual(['fr-FR']);
	});
});

describe('switching to the session language', () => {
	const runtime = (current: string) => ({
		locales: ['fr', 'fr-CA'] as const,
		baseLocale: 'fr' as const,
		getLocale: () => current as 'fr' | 'fr-CA',
		setLocale: vi.fn()
	});

	it('stays when the shown catalog already serves the session', () => {
		const r = runtime('fr');
		expect(switchToSessionLocale(['fr-FR'], r, memoryStorage())).toBeNull();
		expect(r.setLocale).not.toHaveBeenCalled();
	});

	it('does not ask again a switch that did not stick (refused cookie)', () => {
		const storage = memoryStorage();
		const r = runtime('fr');
		expect(switchToSessionLocale(['fr-CA'], r, storage)).toBe('fr-CA');
		expect(switchToSessionLocale(['fr-CA'], r, storage)).toBeNull();
		expect(r.setLocale).toHaveBeenCalledTimes(1);
	});

	it('forgets the attempt once it stuck, so a later change is followed', () => {
		const storage = memoryStorage();
		switchToSessionLocale(['fr-CA'], runtime('fr'), storage);
		const shown = runtime('fr-CA');
		expect(switchToSessionLocale(['fr-FR'], shown, storage)).toBe('fr');
	});
});

describe('common words', () => {
	it('form a valid catalog every game can lay its own under', () => {
		const dir = resolve(process.cwd(), 'messages');
		expect(checkSources(loadSources(dir))).toEqual([]);
	});
});
