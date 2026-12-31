<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Cluster, Heading, Stack } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import AccountSamples from './AccountSamples.svelte';
	import AdminSamples from './AdminSamples.svelte';
	import BasicSamples from './BasicSamples.svelte';
	import CatalogSamples from './CatalogSamples.svelte';
	import { tabTitle } from '#lib/site.ts';
	import { entryId, folderId, provideContents, type Entry } from './contents.ts';
	import LibrarySamples from './LibrarySamples.svelte';
	import { answerRequests } from './answer-requests.ts';
	import SharedSamples from './SharedSamples.svelte';
	import SiteSamples from './SiteSamples.svelte';
	import SocialSamples from './SocialSamples.svelte';
	import SpotifySamples from './SpotifySamples.svelte';
	import Tokens from './Tokens.svelte';
	import UiSamples from './UiSamples.svelte';

	const title = 'Components';
	const folders = [
		{ name: 'Text and links', Samples: BasicSamples },
		{ name: 'ui', Samples: UiSamples },
		{ name: 'site', Samples: SiteSamples },
		{ name: 'shared', Samples: SharedSamples },
		{ name: 'catalog', Samples: CatalogSamples },
		{ name: 'library', Samples: LibrarySamples },
		{ name: 'social', Samples: SocialSamples },
		{ name: 'account', Samples: AccountSamples },
		{ name: 'spotify', Samples: SpotifySamples },
		{ name: 'admin', Samples: AdminSamples }
	];

	let contents = $state.raw<Entry[]>([]);
	let leaving = $state(false);
	let ready = $state(!session.starting);
	let samples = $state<HTMLElement>();

	provideContents((entry) => (contents = [...contents, entry]));

	const requests = answerRequests();
	onDestroy(requests.end);

	beforeNavigate(({ to }) => {
		leaving = to?.url.pathname !== resolve('/components');
		if (leaving) requests.pause();
		else requests.resume();
	});

	onMount(() => {
		document.title = tabTitle(title);
		const preload = document.body.dataset.sveltekitPreloadData;
		document.body.dataset.sveltekitPreloadData = 'false';
		return () => (document.body.dataset.sveltekitPreloadData = preload);
	});

	$effect(() => {
		if (ready || session.starting) return;
		ready = true;
		void tick().then(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
	});

	function keepHere(event: Event) {
		const { target } = event;
		if (!(target instanceof Element)) return;
		const inSample = isSample(target);
		requests.used(inSample);
		if (!inSample) return;
		const link = target.closest('a');
		if (target.closest('.site-header .admin-toggle')) event.stopPropagation();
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
					<Cluster>
						{#each contents.filter(({ folder }) => folder === name) as entry (entry.name)}
							<a href="#{entryId(entry)}">{entry.name}</a>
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
			{#each ready ? folders : [] as { name, Samples } (name)}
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

<style>
	nav {
		line-height: var(--reading-line-height);
	}
</style>
