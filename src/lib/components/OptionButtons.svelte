<script lang="ts">
	import type { Option } from '$lib/types';

	let {
		options,
		disabled = false,
		onselect
	}: {
		options: Option[];
		disabled?: boolean;
		onselect: (option: Option) => void;
	} = $props();

	function handleClick(option: Option) {
		if (!disabled) {
			onselect(option);
		}
	}

	function handleKeyDown(event: KeyboardEvent, option: Option) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleClick(option);
		}
	}
</script>

<div class="options-container flex flex-wrap gap-3 py-4 border-t border-gray-200">
	{#each options as option (option.id)}
		<button
			type="button"
			class="option-button px-5 py-3 bg-blue-600 text-white rounded-lg font-medium
				hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
				disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600
				transition-colors duration-150 min-h-[44px] text-sm md:text-base"
			class:disabled
			onclick={() => handleClick(option)}
			onkeydown={(e) => handleKeyDown(e, option)}
			{disabled}
		>
			{option.label}
		</button>
	{/each}
</div>
