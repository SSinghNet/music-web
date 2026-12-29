<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import '@fontsource-variable/instrument-sans/wght.css';
	import '@fontsource-variable/instrument-sans/wght-italic.css';
	import '#lib/theme/base.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { SiteFooter, SiteHeader } from '#lib/components/site/index.ts';
	import { expectReturn } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	void session.start();

	beforeNavigate(({ type }) => expectReturn(type === 'popstate'));
	afterNavigate(() => expectReturn(false));
</script>

<svelte:window onstorage={session.followOtherTabs} onpageshow={session.followAfterReturn} />

<Tooltip.Provider delayDuration={300}>
	<a class="button skip-link" href="#main">Skip to content</a>
	<div class="site">
		<SiteHeader />
		<main id="main" tabindex="-1">{@render children()}</main>
		<SiteFooter />
	</div>
</Tooltip.Provider>

<style>
	.skip-link {
		position: absolute;
		z-index: 1;
		inset-block-start: var(--space-small);
		inset-inline-start: var(--site-gutter);
	}

	.skip-link:not(:focus) {
		clip-path: inset(50%);
		pointer-events: none;
	}

	main:focus {
		outline: none;
	}

	.site {
		display: grid;
		grid-template-rows: auto 1fr auto;
		grid-template-columns: minmax(0, 1fr);
		min-block-size: 100dvh;
	}

	main {
		box-sizing: border-box;
		inline-size: 100%;
		max-inline-size: var(--content-max-width);
		margin-inline: auto;
		padding: var(--site-main-padding) var(--site-gutter);
	}
</style>
