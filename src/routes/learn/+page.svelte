<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { learnerStore, isProfileComplete, resetLearner } from '$lib/stores/learner';
	import {
		conversationStore,
		addUserTurn,
		addAssistantTurn,
		getHistory,
		clearConversation
	} from '$lib/stores/conversation';
	import ChatMessage from '$lib/components/ChatMessage.svelte';
	import OptionButtons from '$lib/components/OptionButtons.svelte';
	import type { Option, UserChoice, AIResponse } from '$lib/types';

	let loading = $state(false);
	let error: string | null = $state(null);
	let currentOptions: Option[] = $state([]);
	let checkIn: string | null = $state(null);
	let conversationDiv: HTMLDivElement | undefined = $state();
	let mounted = $state(false);

	// Auto-scroll to bottom when conversation changes or loading state changes
	$effect(() => {
		// Track dependencies by reading their values
		const conversationLength = $conversationStore.length;
		const isLoading = loading;
		// Use values to prevent unused variable warnings
		void conversationLength;
		void isLoading;
		// Scroll after DOM update
		tick().then(() => {
			if (conversationDiv) {
				conversationDiv.scrollTop = conversationDiv.scrollHeight;
			}
		});
	});

	onMount(() => {
		// Redirect if no profile
		if (!$isProfileComplete) {
			goto('/');
			return;
		}
		mounted = true;
		// Make initial call to start learning
		startLearning();
	});

	async function startLearning() {
		loading = true;
		error = null;

		try {
			const response = await callChat({
				optionId: 'start',
				label: 'Start learning',
				intent: 'continue'
			});

			addAssistantTurn(response);
			currentOptions = response.options;
			checkIn = response.checkIn || null;
		} catch (err) {
			console.error('Failed to start learning:', err);
			error = 'Failed to start learning. Please try again.';
		} finally {
			loading = false;
		}
	}

	async function handleOptionSelect(option: Option) {
		const choice: UserChoice = {
			optionId: option.id,
			label: option.label,
			intent: option.intent
		};

		// Add user turn
		addUserTurn(choice);

		// Clear current options while loading
		currentOptions = [];
		checkIn = null;
		loading = true;
		error = null;

		try {
			const response = await callChat(choice);

			addAssistantTurn(response);
			currentOptions = response.options;
			checkIn = response.checkIn || null;
		} catch (err) {
			console.error('Chat request failed:', err);
			error = 'Something went wrong. Please try again.';
		} finally {
			loading = false;
		}
	}

	async function callChat(userChoice: UserChoice): Promise<AIResponse> {
		const response = await fetch('/api/chat', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				profile: $learnerStore,
				history: getHistory(15),
				topic: $learnerStore?.currentTopic,
				userChoice
			})
		});

		if (!response.ok) {
			const data = await response.json();
			throw new Error(data.message || 'Request failed');
		}

		return response.json();
	}

	function handleRetry() {
		if ($conversationStore.length === 0) {
			// No conversation yet, restart from beginning
			startLearning();
		} else {
			// Try the last request again
			startLearning();
		}
	}

	function handleStartOver() {
		clearConversation();
		resetLearner();
		goto('/');
	}
</script>

{#if mounted}
	<div class="learning-container max-w-3xl mx-auto px-4 py-6 flex flex-col h-screen">
		<!-- Header with topic -->
		<header class="flex items-center justify-between pb-4 border-b border-gray-200 shrink-0">
			<div>
				<h1 class="text-xl font-bold text-gray-900">
					Learning: {$learnerStore?.currentTopic}
				</h1>
				<p class="text-sm text-gray-500 mt-1">
					Click an option below to guide your learning
				</p>
			</div>
			<button
				type="button"
				onclick={handleStartOver}
				class="text-gray-500 hover:text-gray-700 text-sm font-medium px-3 py-2 rounded-lg
					hover:bg-gray-100 transition-colors"
			>
				Start Over
			</button>
		</header>

		<!-- Conversation history -->
		<div
			class="conversation flex-1 overflow-y-auto space-y-4 py-4"
			bind:this={conversationDiv}
		>
			{#each $conversationStore as turn, index (index)}
				<ChatMessage {turn} />
			{/each}

			<!-- Loading indicator -->
			{#if loading}
				<div class="loading flex items-center justify-center py-6">
					<div class="flex items-center gap-3 text-gray-400">
						<div class="flex space-x-1">
							<div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms;"></div>
							<div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms;"></div>
							<div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms;"></div>
						</div>
						<span>Thinking...</span>
					</div>
				</div>
			{/if}

			<!-- Error display -->
			{#if error}
				<div class="error bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center">
					<p class="mb-3">{error}</p>
					<button
						type="button"
						onclick={handleRetry}
						class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700
							focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2
							transition-colors text-sm font-medium"
					>
						Try Again
					</button>
				</div>
			{/if}
		</div>

		<!-- Check-in prompt -->
		{#if checkIn && !loading}
			<div class="check-in text-center text-gray-600 italic py-3 px-4 bg-amber-50 border border-amber-200 rounded-lg mb-4">
				{checkIn}
			</div>
		{/if}

		<!-- Options -->
		{#if currentOptions.length > 0 && !loading && !error}
			<div class="shrink-0">
				<OptionButtons
					options={currentOptions}
					disabled={loading}
					onselect={handleOptionSelect}
				/>
			</div>
		{/if}
	</div>
{/if}
