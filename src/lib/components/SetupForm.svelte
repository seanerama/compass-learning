<script lang="ts">
  interface Props {
    oncomplete: (data: { anchors: string[]; readingLevel: string }) => void;
  }

  let { oncomplete }: Props = $props();

  let anchors: string[] = $state([]);
  let newAnchor = $state('');
  let readingLevel = $state('');
  let showValidation = $state(false);

  let anchorsValid = $derived(anchors.length >= 3);
  let readingLevelValid = $derived(readingLevel.trim() !== '');
  let isValid = $derived(anchorsValid && readingLevelValid);

  function addAnchor() {
    const trimmed = newAnchor.trim();
    if (trimmed && !anchors.includes(trimmed)) {
      anchors = [...anchors, trimmed];
      newAnchor = '';
    }
  }

  function removeAnchor(anchor: string) {
    anchors = anchors.filter((a) => a !== anchor);
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addAnchor();
    }
  }

  function handleSubmit() {
    showValidation = true;
    if (isValid) {
      oncomplete({ anchors, readingLevel });
    }
  }
</script>

<div class="space-y-8">
  <div>
    <h2 class="text-2xl font-bold text-gray-800 mb-2">Welcome to Compass Learning</h2>
    <p class="text-gray-600">
      Let's set up your learning profile. This helps us explain new concepts using things you
      already know.
    </p>
  </div>

  <!-- Anchors Section -->
  <div class="space-y-4">
    <div>
      <label for="anchor-input" class="block text-lg font-semibold text-gray-700 mb-1">
        Your Knowledge Anchors
      </label>
      <p class="text-gray-600 text-sm mb-3">
        What are some topics you know really well? We'll use these to help explain new concepts.
        Add at least 3 topics.
      </p>
    </div>

    <div class="flex gap-2">
      <input
        id="anchor-input"
        type="text"
        bind:value={newAnchor}
        onkeydown={handleKeydown}
        placeholder="e.g., cooking, basketball, video games..."
        class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
      />
      <button
        type="button"
        onclick={addAnchor}
        disabled={!newAnchor.trim()}
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        Add
      </button>
    </div>

    <!-- Anchor Chips -->
    {#if anchors.length > 0}
      <div class="flex flex-wrap gap-2">
        {#each anchors as anchor (anchor)}
          <span
            class="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full"
          >
            {anchor}
            <button
              type="button"
              onclick={() => removeAnchor(anchor)}
              class="ml-1 hover:text-blue-600 focus:outline-none"
              aria-label="Remove {anchor}"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </span>
        {/each}
      </div>
    {/if}

    {#if showValidation && !anchorsValid}
      <p class="text-red-600 text-sm">Please add at least 3 anchors to continue.</p>
    {/if}

    <p class="text-gray-500 text-sm">
      {anchors.length}/3 anchors added
      {#if anchors.length >= 3}
        <span class="text-green-600 ml-1">Ready!</span>
      {/if}
    </p>
  </div>

  <!-- Reading Level Section -->
  <div class="space-y-2">
    <label for="reading-level" class="block text-lg font-semibold text-gray-700">
      Your Reading Level
    </label>
    <p class="text-gray-600 text-sm mb-2">
      How would you describe your reading level? This helps us adjust explanations to be just right
      for you.
    </p>
    <input
      id="reading-level"
      type="text"
      bind:value={readingLevel}
      placeholder="e.g., middle school, high school, college, adult"
      class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
    />
    {#if showValidation && !readingLevelValid}
      <p class="text-red-600 text-sm">Please enter your reading level.</p>
    {/if}
  </div>

  <!-- Continue Button -->
  <button
    type="button"
    onclick={handleSubmit}
    class="w-full px-6 py-3 bg-blue-600 text-white text-lg font-medium rounded-lg hover:bg-blue-700 transition-colors"
  >
    Continue
  </button>
</div>
