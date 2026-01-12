<script lang="ts">
	import type { ConversationTurn } from '$lib/types';

	let { turn }: { turn: ConversationTurn } = $props();

	function renderMarkdown(text: string): string {
		return text
			// Headers (must come before other replacements)
			.replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
			.replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>')
			.replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
			// Bold and italic
			.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
			.replace(/\*(.*?)\*/g, '<em>$1</em>')
			// Unordered lists
			.replace(/^- (.*$)/gm, '<li class="ml-4">$1</li>')
			.replace(/(<li.*<\/li>\n?)+/g, '<ul class="list-disc my-2">$&</ul>')
			// Ordered lists
			.replace(/^\d+\. (.*$)/gm, '<li class="ml-4">$1</li>')
			// Line breaks
			.replace(/\n/g, '<br>');
	}
</script>

{#if turn.role === 'assistant'}
	<div class="assistant-message bg-white rounded-lg p-4 shadow-sm border border-gray-100">
		<div class="prose prose-sm max-w-none text-gray-800 leading-relaxed">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- Safe: renderMarkdown only transforms basic formatting -->
			{@html renderMarkdown(turn.content)}
		</div>
	</div>
{:else}
	<div class="user-message flex justify-end">
		<span
			class="inline-block bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium max-w-xs"
		>
			{turn.content}
		</span>
	</div>
{/if}
