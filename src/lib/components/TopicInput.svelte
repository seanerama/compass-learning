<script lang="ts">
  interface Props {
    oncomplete: (data: { topic: string; url?: string }) => void;
  }

  let { oncomplete }: Props = $props();

  let topic = $state('');
  let url = $state('');
  let showUrlInput = $state(false);
  let showValidation = $state(false);

  let topicValid = $derived(topic.trim() !== '');
  let urlValid = $derived(!url.trim() || isValidUrl(url.trim()));

  function isValidUrl(string: string): boolean {
    try {
      new URL(string);
      return true;
    } catch {
      return false;
    }
  }

  function handleSubmit() {
    showValidation = true;
    if (topicValid && urlValid) {
      oncomplete({
        topic: topic.trim(),
        url: url.trim() || undefined
      });
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && topicValid && urlValid) {
      handleSubmit();
    }
  }
</script>

<div class="space-y-8">
  <div>
    <h2 class="text-2xl font-bold text-gray-800 mb-2">What would you like to learn?</h2>
    <p class="text-gray-600">
      Tell us what topic you'd like to explore today. We'll guide you through it step by step.
    </p>
  </div>

  <!-- Topic Input -->
  <div class="space-y-2">
    <label for="topic-input" class="block text-lg font-semibold text-gray-700">
      Learning Topic
    </label>
    <input
      id="topic-input"
      type="text"
      bind:value={topic}
      onkeydown={handleKeydown}
      placeholder="e.g., quantum physics, machine learning, ancient Rome..."
      class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
    />
    {#if showValidation && !topicValid}
      <p class="text-red-600 text-sm">Please enter a topic you'd like to learn about.</p>
    {/if}
  </div>

  <!-- Optional URL Section -->
  <div class="space-y-2">
    <button
      type="button"
      onclick={() => (showUrlInput = !showUrlInput)}
      class="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
    >
      <svg
        class="w-4 h-4 transition-transform {showUrlInput ? 'rotate-90' : ''}"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
      Or paste a URL to learn from (optional)
    </button>

    {#if showUrlInput}
      <div class="pl-5 space-y-2">
        <input
          type="url"
          bind:value={url}
          placeholder="https://example.com/article"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        {#if showValidation && url.trim() && !urlValid}
          <p class="text-red-600 text-sm">Please enter a valid URL.</p>
        {/if}
        <p class="text-gray-500 text-sm">
          We'll extract the content and help you understand it.
        </p>
      </div>
    {/if}
  </div>

  <!-- Start Button -->
  <button
    type="button"
    onclick={handleSubmit}
    disabled={!topicValid}
    class="w-full px-6 py-3 bg-green-600 text-white text-lg font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
  >
    Start Learning
  </button>

  <p class="text-center text-gray-500 text-sm">
    Great choices! You're ready to begin your learning journey.
  </p>
</div>
