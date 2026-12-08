import { describe, expect, it } from 'vitest';
import { gameAudioPath, voiceLines } from './voice.js';

describe('gameAudioPath', () => {
	it('keeps a /gameassets/ path and prefixes a relative one', () => {
		expect(gameAudioPath('/gameassets/voice/a.mp3')).toBe('/gameassets/voice/a.mp3');
		expect(gameAudioPath('voice/a.mp3')).toBe('/gameassets/voice/a.mp3');
		expect(gameAudioPath('/voice/a.mp3')).toBe('/gameassets/voice/a.mp3');
	});
	it('gives null for nothing, so the console uses its own voice', () => {
		expect(gameAudioPath(undefined)).toBeNull();
		expect(gameAudioPath(null)).toBeNull();
		expect(gameAudioPath('  ')).toBeNull();
	});
});

describe('voiceLines', () => {
	const voice = voiceLines(
		{ 'Bonjour.': 'a1.mp3', 'Au revoir.': 'b2.mp3', 'Encore.': 'a1.mp3' },
		'voice'
	);
	it('finds the recording of an exact sentence', () => {
		expect(voice.audioFor('Bonjour.')).toBe('/gameassets/voice/a1.mp3');
	});
	it('has nothing for another sentence, even close', () => {
		expect(voice.audioFor('Bonjour')).toBeUndefined();
	});
	it('lists every recording once', () => {
		expect(voice.all().sort()).toEqual(['/gameassets/voice/a1.mp3', '/gameassets/voice/b2.mp3']);
	});
});
