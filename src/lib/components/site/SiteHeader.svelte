<script lang="ts">
	import { siteName } from '#lib/site.ts';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import { onMount, tick } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/account/AccountMenu.svelte';
	import { IconButton, NavLinks, placeIn, TextField } from '#lib/components/ui/index.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import AdminToggle from './AdminToggle.svelte';

	const sections = $derived([
		{ href: resolve('/new-music'), name: 'New music' },
		{ href: resolve('/releases'), name: 'Releases' },
		{ href: resolve('/reviews'), name: 'Reviews' },
		{ href: resolve('/charts'), name: 'Charts' },
		{ href: resolve('/artists'), name: 'Artists' },
		{ href: resolve('/labels'), name: 'Labels' },
		{ href: resolve('/tags'), name: 'Tags' },
		...(session.user ? [{ href: resolve('/library'), name: 'Library' }] : [])
	]);

	let query = $derived(
		page.url.pathname === resolve('/search') ? (page.url.searchParams.get('q') ?? '') : ''
	);

	let header = $state<HTMLElement>();
	let searching = $state(false);

	async function setSearching(value: boolean) {
		searching = value;
		await tick();
		header
			?.querySelector<HTMLElement>(value ? 'input[type="search"]' : '.open-search button')
			?.focus();
	}

	let sectionsWidth = $state(0);
	let more = $state({ before: false, after: false });

	function noteMore() {
		const element = header?.querySelector<HTMLElement>('.sections');
		if (!element) return;
		const { scrollLeft, scrollWidth, clientWidth } = element;
		more = { before: scrollLeft > 1, after: scrollWidth - clientWidth - scrollLeft > 1 };
	}

	function showCurrentSection() {
		const sections = header?.querySelector<HTMLElement>('.sections');
		const current = sections?.querySelector<HTMLElement>('[aria-current]');
		if (sections && current) {
			const room = sections.clientWidth - current.offsetWidth;
			sections.scrollLeft = current.offsetLeft - room / 2;
		}
		noteMore();
	}

	$effect(() => {
		if (sectionsWidth > 0 && sections.length > 0) showCurrentSection();
	});

	onMount(() => void document.fonts?.ready.then(noteMore));

	afterNavigate(() => {
		searching = false;
		showCurrentSection();
	});

	const at = (href: string) => page.url.pathname === href;
</script>

<header bind:this={header} class="site-header">
	<div class={['inner', { searching }]}>
		<a class="name" href={resolve('/')}>{siteName}</a>
		<div
			class={['sections', { 'more-before': more.before, 'more-after': more.after }]}
			bind:clientWidth={sectionsWidth}
			onscroll={noteMore}
		>
			<NavLinks
				label="Main"
				links={sections.map((section) => ({
					...section,
					current: placeIn(page.url.pathname, section.href)
				}))}
			/>
		</div>
		<div class="open-search">
			<IconButton
				icon={Search}
				label="Open search"
				kind="quiet"
				onclick={() => setSearching(true)}
			/>
		</div>
		<form role="search" action={resolve('/search')}>
			<TextField
				label="Search"
				name="q"
				type="search"
				placeholder="Search"
				maxlength={200}
				required
				onkeydown={(event) => {
					if (event.key === 'Escape' && searching) void setSearching(false);
				}}
				bind:value={query}
			/>
			<div class="submit">
				<IconButton type="submit" icon={Search} label="Search" kind="quiet" />
			</div>
			<div class="close-search">
				<IconButton
					icon={X}
					label="Close search"
					kind="quiet"
					onclick={() => setSearching(false)}
				/>
			</div>
		</form>
		<div class="account">
			{#if session.profile}
				{#if session.admin}<AdminToggle bind:on={adminOptions.on} />{/if}
				<AccountMenu profile={session.profile} />
			{:else if !session.starting}
				<NavLinks
					label="Account"
					links={[{ href: resolve('/sign-in'), name: 'Sign in', current: at(resolve('/sign-in')) }]}
				/>
			{/if}
		</div>
	</div>
</header>

<style>
	.site-header {
		border-block-end: var(--site-border);
		background: var(--site-header-background);
	}

	@media (max-width: 50rem), (pointer: coarse) {
		.site-header {
			position: sticky;
			z-index: 1;
			inset-block-start: calc(-1 * var(--site-top-size));
		}

		.site-header:has(:global(:focus-visible)) {
			inset-block-start: 0;
		}
	}

	.inner {
		display: grid;
		grid-template:
			'name account account' var(--site-top-size)
			'sections sections search' var(--site-sections-size) / minmax(0, 1fr) auto auto;
		align-items: center;
		column-gap: var(--space-small);
		box-sizing: border-box;
		max-inline-size: var(--content-max-width);
		margin-inline: auto;
		padding-inline: var(--site-gutter);
	}

	.name {
		grid-area: name;
		justify-self: start;
		color: var(--color-text);
		font-size: var(--site-name-size-narrow);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
		white-space: nowrap;
	}

	@media (pointer: coarse) {
		.name {
			padding-block: var(--space-small);
		}
	}

	.sections {
		grid-area: sections;
		position: relative;
		min-inline-size: 0;
		overflow: auto hidden;
		scrollbar-width: none;
		scroll-padding-inline: var(--site-sections-fade);
	}

	.more-before,
	.more-after {
		--fade-before: 0rem;
		--fade-after: 0rem;

		mask-image: linear-gradient(
			to right,
			transparent,
			black var(--fade-before),
			black calc(100% - var(--fade-after)),
			transparent
		);
	}

	.more-before {
		--fade-before: var(--site-sections-fade);
	}

	.more-after {
		--fade-after: var(--site-sections-fade);
	}

	.sections :global(.cluster) {
		flex-wrap: nowrap;
		gap: 0 var(--site-sections-gap);
	}

	.site-header :global(.nav) {
		border: 0;
	}

	.open-search {
		grid-area: search;
		margin-inline-end: var(--site-search-offset);
	}

	form {
		grid-column: sections / search;
		grid-row: sections;
		display: none;
		position: relative;
		align-items: center;
		min-inline-size: 0;
	}

	form :global(.field) {
		display: block;
		flex: 1;
		max-inline-size: none;
	}

	form :global(.field-label) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	form :global(.field-control) {
		padding-inline-end: var(--button-size);
	}

	.submit {
		position: absolute;
		inset-block: 0;
		inset-inline-end: var(--button-size);
	}

	.searching form {
		display: flex;
	}

	.searching .sections,
	.searching .open-search {
		display: none;
	}

	.account {
		grid-area: account;
		display: flex;
		align-items: center;
		gap: var(--space-small);
		justify-self: end;
		max-inline-size: var(--site-account-max-width);
	}

	.account > :global(*) {
		min-inline-size: 0;
	}

	.account:empty {
		display: none;
	}

	@container site (inline-size < 24rem) {
		.account {
			max-inline-size: var(--site-account-max-width-tight);
		}
	}

	@container site (inline-size >= 44rem) {
		.site-header {
			inset-block-start: 0;
		}

		.inner {
			grid-template: 'name sections search account' auto / auto minmax(0, 1fr) auto auto;
			column-gap: var(--space-medium);
			padding-block: var(--site-header-padding);
		}

		.name {
			font-size: var(--site-name-size);
		}

		.account,
		.account:empty {
			display: flex;
			justify-content: end;
			max-inline-size: none;
			min-inline-size: var(--site-account-min-width);
		}

		.account > :global(.nav) {
			max-inline-size: var(--site-account-max-width);
		}

		.sections,
		form {
			margin-inline-start: var(--space-medium);
		}

		.sections :global(.cluster) {
			gap: 0 var(--tab-gap);
		}

		.open-search {
			margin-inline-end: 0;
		}
	}

	@container site (inline-size < 27rem) or (44rem <= inline-size < 66rem) {
		.sections :global(.cluster) {
			gap: 0 var(--site-sections-gap-tight);
		}

		.sections :global(.nav-link) {
			font-size: var(--site-sections-font-size-tight);
		}
	}

	@container site (inline-size >= 66rem) {
		.inner {
			grid-template-columns:
				auto minmax(max-content, 1fr) minmax(var(--site-search-min-width), var(--site-search-width))
				auto;
		}

		.inner .sections {
			display: block;
		}

		.inner form {
			display: block;
			grid-column: search;
			margin-inline-start: 0;
		}

		.inner .open-search,
		.close-search {
			display: none;
		}

		.submit {
			inset-inline-end: 0;
		}
	}
</style>
