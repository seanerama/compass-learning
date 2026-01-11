<script lang="ts">
	import { goto } from '$app/navigation';
	import SetupForm from '$lib/components/SetupForm.svelte';
	import TopicInput from '$lib/components/TopicInput.svelte';
	import { updateLearner } from '$lib/stores/learner';
	import { clearConversation } from '$lib/stores/conversation';

	let step = $state(1);
	let anchors: string[] = $state([]);
	let readingLevel = $state('');

	function handleAnchorsComplete(data: { anchors: string[]; readingLevel: string }) {
		anchors = data.anchors;
		readingLevel = data.readingLevel;
		step = 2;
	}

	function handleTopicComplete(data: { topic: string; url?: string }) {
		const { topic } = data;

		// Update store with complete profile
		updateLearner({
			anchors,
			readingLevel,
			currentTopic: topic
		});

		// Clear any previous conversation
		clearConversation();

		// Navigate to learning page
		goto('/learn');
	}

	function goBack() {
		step = 1;
	}
</script>

<main class="py-8 px-4">
	<div class="max-w-2xl mx-auto">
		<!-- Progress Indicator -->
		<div class="mb-8">
			<div class="flex items-center justify-center gap-4">
				<div
					class="flex items-center justify-center w-8 h-8 rounded-full {step >= 1
						? 'bg-blue-600 text-white'
						: 'bg-gray-200 text-gray-500'}"
				>
					1
				</div>
				<div class="w-16 h-1 {step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}"></div>
				<div
					class="flex items-center justify-center w-8 h-8 rounded-full {step >= 2
						? 'bg-blue-600 text-white'
						: 'bg-gray-200 text-gray-500'}"
				>
					2
				</div>
			</div>
			<div class="flex justify-between mt-2 text-sm text-gray-600 px-4">
				<span>Your Profile</span>
				<span>Choose Topic</span>
			</div>
		</div>

		<!-- Form Container -->
		<div class="bg-white rounded-xl shadow-lg p-6 md:p-8">
			{#if step === 1}
				<SetupForm oncomplete={handleAnchorsComplete} />
			{:else}
				<div class="mb-6">
					<button
						type="button"
						onclick={goBack}
						class="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15 19l-7-7 7-7"
							/>
						</svg>
						Back to profile
					</button>
				</div>
				<TopicInput oncomplete={handleTopicComplete} />
			{/if}
		</div>

		<!-- Footer -->
		<p class="text-center text-gray-400 text-sm mt-8">
			Compass Learning adapts explanations to your knowledge and interests.
		</p>
	</div>
</main>
