<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Message, Stack } from '#lib/components/ui/index.ts';
	import { cssOf, kindOf, readTokens, type Token } from './tokens.ts';

	let tokens = $state.raw<Token[]>([]);
	let copied = $state(false);
	const changes = new SvelteMap<string, string>();
	const css = $derived(cssOf(Object.fromEntries(changes)));

	onMount(() => {
		const read = () => (tokens = readTokens());
		const observer = new MutationObserver(read);
		observer.observe(document.head, { childList: true, subtree: true, characterData: true });
		document.head.addEventListener('load', read, true);
		read();
		return () => {
			observer.disconnect();
			document.head.removeEventListener('load', read, true);
			reset();
		};
	});

	function change({ name, value }: Token, wanted: string) {
		copied = false;
		if (wanted.trim() === '' || wanted.trim() === value) {
			changes.delete(name);
			document.documentElement.style.removeProperty(name);
		} else {
			changes.set(name, wanted.trim());
			document.documentElement.style.setProperty(name, wanted);
		}
	}

	function reset() {
		for (const name of changes.keys()) document.documentElement.style.removeProperty(name);
		changes.clear();
		copied = false;
	}

	async function copy() {
		await navigator.clipboard.writeText(css);
		copied = true;
	}
</script>

<Stack>
	<p>
		These are the values in <code>src/lib/theme/tokens.css</code>. Change one to see it on this page
		at once. Nothing is saved, and leaving the page undoes the changes.
	</p>
	<div class="wide">
		<table>
			<thead>
				<tr>
					<th scope="col">Name</th>
					<th scope="col">Value</th>
					<th scope="col">Sample</th>
				</tr>
			</thead>
			<tbody>
				{#each tokens as token (token.name)}
					{const { name, value } = $derived(token)}
					{const kind = $derived(kindOf(name))}
					{const current = $derived(`var(${name})`)}
					<tr>
						<th scope="row" id="token{name}"><code>{name}</code></th>
						<td>
							<input
								aria-labelledby="token{name}"
								autocomplete="off"
								spellcheck="false"
								value={changes.get(name) ?? value}
								oninput={(event) => change(token, event.currentTarget.value)}
								onblur={(event) => (event.currentTarget.value = changes.get(name) ?? value)}
							/>
						</td>
						<td>
							{#if kind === 'color'}
								<div class="box" style:background-color={current}></div>
							{:else if kind === 'font'}
								<span style:font-family={current}>The quick brown fox, 0123456789</span>
							{:else if kind === 'length'}
								<div class="bar" style:inline-size={current}></div>
							{:else if kind === 'border'}
								<div class="box" style:outline="none" style:border={current}></div>
							{:else if kind === 'border-style'}
								<div class="box" style:outline="none" style:border="medium {current}"></div>
							{:else if kind === 'shadow'}
								<div class="box" style:box-shadow={current}></div>
							{:else if kind === 'mark'}
								<span class="mark" style:--mark={current}></span>
							{:else if kind === 'radius'}
								<div class="box" style:border-radius={current}></div>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<Cluster>
		<ActionButton action={copy} disabled={changes.size === 0}>Copy the changed CSS</ActionButton>
		<Button disabled={changes.size === 0} onclick={reset}>Undo all changes</Button>
	</Cluster>
	{#if copied}<Message>Copied.</Message>{/if}
	{#if changes.size > 0}<pre>{css}</pre>{/if}
</Stack>

<style>
	.wide {
		overflow-x: auto;
	}

	th {
		white-space: nowrap;
	}

	.box {
		inline-size: 6rem;
		block-size: 1.5rem;
		outline: thin solid;
	}

	.mark::before {
		content: var(--mark);
	}

	.bar {
		block-size: 1rem;
		max-inline-size: 100%;
		background-color: currentColor;
	}
</style>
