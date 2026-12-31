<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import '@fontsource-variable/instrument-sans/wght.css';
	import '@fontsource-variable/instrument-sans/wght-italic.css';
	import '#lib/theme/base.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { SiteFooter, SiteHeader } from '#lib/components/site/index.ts';
	import { focusClickedButton } from '#lib/state/clicked-button.ts';
	import { expectReturn } from '#lib/state/kept.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	void session.start();

	beforeNavigate(({ type }) => expectReturn(type === 'popstate'));
	afterNavigate(() => expectReturn(false));
</script>

<svelte:window
	onstorage={(event) => {
		adminOptions.followOtherTabs(event);
		session.followOtherTabs(event);
	}}
	onpageshow={(event) => {
		adminOptions.followAfterReturn(event);
		session.followAfterReturn(event);
	}}
/>
<svelte:document onclickcapture={focusClickedButton} />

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
		isolation: isolate;
		container: site / inline-size;
		display: flex;
		flex-direction: column;
		min-block-size: 100dvh;
	}

	main {
		flex: 1;
		box-sizing: border-box;
		inline-size: 100%;
		max-inline-size: var(--content-max-width);
		margin-inline: auto;
		padding: var(--site-main-padding) var(--site-gutter);
	}
</style>
