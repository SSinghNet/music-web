<script lang="ts">
	import {
		ActivityCard,
		ExportData,
		Feed,
		Figures,
		FollowButton,
		ProfileFollows,
		ProfileHeader,
		RankedReviews,
		StatisticsTable,
		UserCard,
		UserFollows,
		UserStatistics
	} from '#lib/components/social/index.ts';
	import { succeed } from './fakes.ts';
	import { emptyId, failingId, waitingId } from './sample-answers.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'social';
	const users = {
		Normal: data.user,
		'No picture, no display name': { ...data.user, display_name: '', picture_url: '' },
		'Long text': data.longUser
	};
</script>

<Sample {folder} name="ActivityCard">
	<States of={data.activities}>
		{#snippet show(activity)}<ActivityCard {activity} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ExportData">
	<State label="Downloads nothing here"><ExportData /></State>
</Sample>

<Sample {folder} name="Feed">
	<Feed />
</Sample>

<Sample {folder} name="FollowButton">
	<State label="Following, and follows you">
		<FollowButton userId="sample-user" onchange={succeed} />
	</State>
	<State label="Not following"><FollowButton userId="sample-stranger" onchange={succeed} /></State>
	<State label="Loading"><FollowButton userId={waitingId} onchange={succeed} /></State>
	<State label="Error"><FollowButton userId={failingId} onchange={succeed} /></State>
</Sample>

<Sample {folder} name="Figures">
	<Figures
		figures={[
			{ term: 'Reviews', value: 1234 },
			{ term: 'Average score', value: 72.5 }
		]}
	/>
</Sample>

<Sample {folder} name="ProfileFollows">
	<State label="Normal"><ProfileFollows profile={data.profile} /></State>
	<State label="No followers"><ProfileFollows profile={data.bareProfile} /></State>
</Sample>

<Sample {folder} name="ProfileHeader">
	<State label="Sign in to see the button too">
		<ProfileHeader profile={data.profile} onchange={succeed} />
	</State>
	<State label="No picture and no text">
		<ProfileHeader profile={data.bareProfile} onchange={succeed} />
	</State>
</Sample>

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

<Sample {folder} name="UserCard">
	<States of={users}>
		{#snippet show(user)}<UserCard {user} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="UserFollows">
	<State label="Followers"><UserFollows userId="sample-user" direction="followers" /></State>
	<State label="Following"><UserFollows userId="sample-user" direction="following" /></State>
	<State label="Empty"><UserFollows userId={emptyId} direction="followers" /></State>
	<State label="Loading"><UserFollows userId={waitingId} direction="followers" /></State>
	<State label="Error"><UserFollows userId={failingId} direction="followers" /></State>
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
