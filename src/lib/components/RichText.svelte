<script lang="ts">
    /**
     * Shows a translated text whose emphasised part is written `<b>…</b>` in the translation
     * file: `<RichText text={m['end.score']({ points })} />`. The text is never injected as
     * HTML: only `<b>` is understood, and rendered as `<strong>`.
     */
    let { text }: { text: string } = $props();
    const parts = $derived(text.split(/<b>(.*?)<\/b>/));
</script>

{#each parts as part, index (index)}{#if index % 2 === 1}<strong>{part}</strong>{:else}{part}{/if}{/each}
