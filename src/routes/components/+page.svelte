<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Cluster, Heading, Stack } from '#lib/components/ui/index.ts';
	import AccountSamples from './AccountSamples.svelte';
	import AdminSamples from './AdminSamples.svelte';
	import BasicSamples from './BasicSamples.svelte';
	import CatalogSamples from './CatalogSamples.svelte';
	import { entryId, folderId, provideContents, type Entry } from './contents.ts';
	import LibrarySamples from './LibrarySamples.svelte';
	import { refuseRequests } from './refuse-requests.ts';
	import SharedSamples from './SharedSamples.svelte';
	import SpotifySamples from './SpotifySamples.svelte';
	import Tokens from './Tokens.svelte';
	import UiSamples from './UiSamples.svelte';

	const title = 'Components';
	const folders = [
		{ name: 'Text and links', Samples: BasicSamples },
		{ name: 'ui', Samples: UiSamples },
		{ name: 'shared', Samples: SharedSamples },
		{ name: 'catalog', Samples: CatalogSamples },
		{ name: 'library', Samples: LibrarySamples },
		{ name: 'account', Samples: AccountSamples },
		{ name: 'spotify', Samples: SpotifySamples },
		{ name: 'admin', Samples: AdminSamples }
	];

	let contents = $state.raw<Entry[]>([]);
	let leaving = $state(false);
	let samples = $state<HTMLElement>();

	provideContents((entry) => (contents = [...contents, entry]));
	onDestroy(refuseRequests(() => leaving));

	beforeNavigate(({ to }) => {
		leaving = to?.url.pathname !== resolve('/components');
	});

	onMount(() => {
		document.title = title;
		const preload = document.body.dataset.sveltekitPreloadData;
		document.body.dataset.sveltekitPreloadData = 'off';
		return () => (document.body.dataset.sveltekitPreloadData = preload);
	});

	function keepHere(event: Event) {
		const { target } = event;
		if (!(target instanceof Element) || !isSample(target)) return;
		const link = target.closest('a');
		if (event.type === 'submit' || (link && !link.getAttribute('href')?.startsWith('#'))) {
			event.preventDefault();
		}
	}

	function isSample(element: Element): boolean {
		if (samples?.contains(element)) return true;
		if (samples?.closest('body > *')?.contains(element)) return false;
		const menu = element.closest('[role="menu"]');
		const trigger = menu && document.querySelector(`[aria-controls="${CSS.escape(menu.id)}"]`);
		return !trigger || Boolean(samples?.contains(trigger));
	}
</script>

<svelte:document
	onclickcapture={keepHere}
	onauxclickcapture={keepHere}
	onsubmitcapture={keepHere}
/>

<Stack>
	<PageTitle {title} />
	<p>
		Every component with sample data, for styling. Nothing here is sent or saved, and links in the
		samples go nowhere.
	</p>
	<nav aria-label="Components on this page">
		<ul>
			<li><a href="#tokens">Tokens</a></li>
			{#each folders as { name } (name)}
				<li>
					<a href="#{folderId(name)}">{name}</a>
					<Cluster as="ul">
						{#each contents.filter(({ folder }) => folder === name) as entry (entry.name)}
							<li><a href="#{entryId(entry)}">{entry.name}</a></li>
						{/each}
					</Cluster>
				</li>
			{/each}
		</ul>
	</nav>
	<section>
		<div id="tokens"><Heading level={2}>Tokens</Heading></div>
		<Tokens />
	</section>
	<div data-samples bind:this={samples} inert={leaving}>
		<Stack>
			{#each folders as { name, Samples } (name)}
				<section>
					<Stack>
						<div id={folderId(name)}><Heading level={2}>{name}</Heading></div>
						<Samples />
					</Stack>
				</section>
			{/each}
		</Stack>
	</div>
</Stack>
