<script lang="ts">
	import { resolve } from '$app/paths';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';

	const folder = 'Text and links';
</script>

<Sample {folder} name="Text">
	<p>
		Body text with <strong>bold</strong>, <em>italic</em>, <code>code</code>, <small>small</small>
		and <a href={resolve('/components')}>a link</a>.
	</p>
	<p>{data.longText}. {data.longText}. {data.longText}. {data.longWord}</p>
	<blockquote>A quotation.</blockquote>
	<pre>A block of code
	with two lines</pre>
	<ul>
		<li>One</li>
		<li>
			Two
			<ul>
				<li>Inside two</li>
			</ul>
		</li>
	</ul>
	<ol>
		<li>First</li>
		<li>Second</li>
	</ol>
	<hr />
	<fieldset>
		<legend>A group</legend>
		<p>Things in a group.</p>
	</fieldset>
</Sample>

<Sample {folder} name="Links">
	<State label="Not visited"><a href="https://example.com/never-visited">A link</a></State>
	<State label="Visited"><a href={resolve('/components')}>A link</a></State>
	<State label="Current page">
		<a href={resolve('/components')} aria-current="page">A link</a>
	</State>
</Sample>
