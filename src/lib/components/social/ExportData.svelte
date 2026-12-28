<script lang="ts">
	import { exportMyData, type ExportKind } from '#lib/api/social.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import { download } from '#lib/download.ts';

	const files: { kind: ExportKind; name: string }[] = [
		{ kind: 'EXPORT_KIND_REVIEWS', name: 'reviews' },
		{ kind: 'EXPORT_KIND_LISTENED', name: 'listened releases' },
		{ kind: 'EXPORT_KIND_LISTS', name: 'lists' }
	];

	async function save(kind: ExportKind) {
		const { file_name, content_type, content } = await exportMyData(kind);
		download(file_name, content_type, content);
	}
</script>

<Stack>
	<p>Each download is a CSV file, which spreadsheet programs can open.</p>
	{#each files as { kind, name } (kind)}
		<div><ActionButton action={() => save(kind)}>Download {name}</ActionButton></div>
	{/each}
</Stack>
