<script lang="ts">
	import { page } from '$app/state';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Message } from '#lib/components/ui/index.ts';
</script>

<PageTitle title={page.status === 404 ? 'Page not found' : 'Something went wrong'} />
<Message kind="error">{page.error?.message}</Message>
