/**
 * Pre-generated voice recordings a game ships for the lines it speaks.
 *
 * The console says `say(sentence)` with its own voice. A game that ships a recording of a line
 * passes it along (`say(sentence, { audio })`): the console plays the file instead — fetched from
 * the game on the console itself, so an offline console sounds the same — and keeps its own voice
 * for every line without a recording.
 *
 * Recordings live in the game's `static/gameassets/…` folder (the console proxy only serves the
 * game's `/gameassets/` URLs). A manifest maps each exact sentence to its file.
 */

/** Options of `say` / `sayAndWait`. */
export interface SpeechOptions {
	/**
	 * A recording of this exact sentence served by the game: `/gameassets/voice/x.mp3`, or a path
	 * relative to `/gameassets/` (`voice/x.mp3`). Missing or unusable: the console's own voice.
	 */
	audio?: string | null;
}

const PREFIX = '/gameassets/';

/** `voice/x.mp3` -> `/gameassets/voice/x.mp3`; already absolute paths are kept; empty -> null. */
export function gameAudioPath(path: string | null | undefined): string | null {
	if (!path) return null;
	const p = path.trim();
	if (!p) return null;
	if (p.startsWith(PREFIX)) return p;
	return PREFIX + p.replace(/^\/+/, '');
}

/** A text -> recording lookup built from a manifest. */
export interface VoiceLines {
	/** The recording of this exact sentence, or undefined (then the console's voice is used). */
	audioFor(sentence: string): string | undefined;
	/** Every recording, to hand to `runTtsCache` so the first `say` plays at once. */
	all(): string[];
}

/**
 * Builds a lookup from a manifest `{ "exact sentence": "file.mp3" }`, the files being served under
 * `/gameassets/<folder>/`.
 *
 * ```ts
 * import manifest from '$lib/voice/manifest.json';
 * const voice = voiceLines(manifest, 'voice');
 * koppelia.say(line, { audio: voice.audioFor(line) });
 * ```
 */
export function voiceLines(manifest: Record<string, string>, folder = 'voice'): VoiceLines {
	const base = gameAudioPath(folder.replace(/\/+$/, '') + '/') as string;
	const map = new Map<string, string>();
	for (const [sentence, file] of Object.entries(manifest)) {
		if (file) map.set(sentence, base + file.replace(/^\/+/, ''));
	}
	return {
		audioFor: (sentence) => map.get(sentence),
		all: () => [...new Set(map.values())]
	};
}
