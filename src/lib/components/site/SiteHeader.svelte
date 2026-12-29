<script lang="ts">
	import { siteName } from '#lib/site.ts';
	import Search from '@lucide/svelte/icons/search';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/account/AccountMenu.svelte';
	import { IconButton, NavLinks, placeIn, TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	const sections = [
		{ href: resolve('/new-music'), name: 'New music' },
		{ href: resolve('/releases'), name: 'Releases' },
		{ href: resolve('/artists'), name: 'Artists' },
		{ href: resolve('/labels'), name: 'Labels' },
		{ href: resolve('/tags'), name: 'Tags' }
	];

	let query = $derived(
		page.url.pathname === resolve('/search') ? (page.url.searchParams.get('q') ?? '') : ''
	);

	const at = (href: string) => page.url.pathname === href;
</script>

<header class="site-header">
	<div class="inner">
		<a class="name" href={resolve('/')}>{siteName}</a>
		<div class="sections">
			<NavLinks
				label="Main"
				links={sections.map((section) => ({
					...section,
					current: placeIn(page.url.pathname, section.href)
				}))}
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
				bind:value={query}
			/>
			<IconButton type="submit" icon={Search} label="Search" kind="quiet" />
		</form>
		<div class="account">
			{#if session.profile}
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
		container-type: inline-size;
		border-block-end: var(--site-border);
		background: var(--site-header-background);
	}

	.inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small);
		box-sizing: border-box;
		max-inline-size: var(--content-max-width);
		margin-inline: auto;
		padding: var(--site-header-padding) var(--site-gutter);
	}

	.name {
		color: var(--color-text);
		font-size: var(--site-name-size-narrow);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
		white-space: nowrap;
	}

	.sections {
		order: 1;
		flex: 1 1 100%;
	}

	.site-header :global(.nav) {
		border: 0;
	}

	form {
		position: relative;
		flex: 1 1 var(--site-search-min-width);
		min-inline-size: 0;
	}

	form :global(.field) {
		display: block;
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

	form :global(.icon-button) {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
	}

	.account {
		max-inline-size: var(--site-account-max-width);
	}

	.account:empty {
		display: none;
	}

	@container (inline-size < 22rem) {
		.account {
			margin-inline-start: auto;
		}

		form {
			order: 1;
			flex-basis: 100%;
		}
	}

	@container (inline-size >= 44rem) {
		.inner {
			column-gap: var(--space-medium);
		}

		.name {
			font-size: var(--site-name-size);
		}

		.sections {
			order: 0;
			flex: 1 1 auto;
			margin-inline-start: var(--space-medium);
		}

		form {
			flex: 0 1 var(--site-search-width);
		}
	}
</style>
