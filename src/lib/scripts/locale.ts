import { localeToSwitchTo } from "@koppelia/i18n-tools/resolve";

/** The console's request answering the session's languages. */
export const LocaleRequest = {
    getSessionLocales: "getSessionLocales",
} as const;

/** What a console that does not know languages yet (or does not answer) speaks. */
export const DEFAULT_LOCALES: readonly string[] = ["fr-FR"];

/** Remembers the last switch asked, so one that does not stick is not asked again. */
const LAST_TRIED_KEY = "koppelia.locale.tried";

/** The parts of a game's Paraglide runtime the follow-up needs. */
export interface LocaleRuntime<Locale extends string> {
    /** The catalogs this build of the game contains. */
    locales: readonly Locale[];
    /** The catalog shown when nothing better fits. */
    baseLocale: Locale;
    getLocale(): Locale;
    /** Switches catalog; Paraglide reloads the page. */
    setLocale(locale: Locale): void;
}

/** The session's languages from a console's answer; the default when it says nothing usable. */
export function parseLocales(raw: unknown): string[] {
    const locales = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === "string" && item !== "") : [];
    return locales.length > 0 ? locales : [...DEFAULT_LOCALES];
}

/**
 * Switches the game to the catalog of the session's main language, once. Nothing changes when
 * the right catalog is shown already, or when a switch was asked and did not stick (a refused
 * cookie would otherwise reload the page for ever).
 * @returns the locale switched to, or null when nothing changed.
 */
export function switchToSessionLocale<Locale extends string>(
    sessionLocales: readonly string[],
    runtime: LocaleRuntime<Locale>,
    storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null,
): Locale | null {
    const current = runtime.getLocale();
    if (storage?.getItem(LAST_TRIED_KEY) === current) storage.removeItem(LAST_TRIED_KEY);
    const wanted = localeToSwitchTo({
        residenceLocales: sessionLocales,
        available: runtime.locales,
        fallback: runtime.baseLocale,
        current,
        lastTried: storage?.getItem(LAST_TRIED_KEY) ?? null,
    });
    if (wanted === null) return null;
    storage?.setItem(LAST_TRIED_KEY, wanted);
    runtime.setLocale(wanted);
    return wanted;
}
