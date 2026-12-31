<script lang="ts">
	import {
		BlankStatistics,
		ProfileHeader,
		ProfileTabs,
		RankedReviews,
		StatisticsTable,
		UserStatistics
	} from '#lib/components/social/index.ts';
	import { emptyId, failingId, waitingId } from './sample-answers.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';

	const folder = 'social';
</script>

<Sample {folder} name="BlankStatistics"><BlankStatistics /></Sample>

<Sample {folder} name="ProfileHeader">
	<State label="Normal">
		<ProfileHeader profile={data.profile} />
	</State>
	<State label="No picture and no text">
		<ProfileHeader profile={data.bareProfile} />
	</State>
</Sample>

<Sample {folder} name="ProfileTabs"><ProfileTabs profile={data.profile} /></Sample>

<Sample {folder} name="RankedReviews">
	<RankedReviews title="Highest scores" reviews={data.statistics.highest_reviews} />
</Sample>

<Sample {folder} name="StatisticsTable">
	<State label="With average scores">
		<StatisticsTable
			caption="Release decades"
			heading="Decade"
			rows={[
				...data.statistics.release_decades,
				{ period: 2030, review_count: 0, average_score: 0 }
			]}
		>
			{#snippet name({ period })}{period}s{/snippet}
		</StatisticsTable>
	</State>
	<State label="Without average scores">
		<StatisticsTable caption="Scores" heading="Score" rows={data.statistics.scores}>
			{#snippet name({ lowest_score, highest_score })}{lowest_score} to {highest_score}{/snippet}
		</StatisticsTable>
	</State>
</Sample>

<Sample {folder} name="UserStatistics">
	<State label="All time">
		<UserStatistics userId="sample-user" year={undefined} />
	</State>
	<State label="One year">
		<UserStatistics userId="sample-user" year={2025} />
	</State>
	<State label="A year without reviews">
		<UserStatistics userId="sample-user" year={1999} />
	</State>
	<State label="Empty">
		<UserStatistics userId={emptyId} year={undefined} />
	</State>
	<State label="Loading">
		<UserStatistics userId={waitingId} year={undefined} />
	</State>
	<State label="Error">
		<UserStatistics userId={failingId} year={undefined} />
	</State>
</Sample>
