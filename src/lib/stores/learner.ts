import { writable, derived } from 'svelte/store';
import type { LearnerProfile } from '$lib/types';

// Main store
export const learnerStore = writable<LearnerProfile | null>(null);

// Derived: is profile complete?
export const isProfileComplete = derived(
  learnerStore,
  ($learner) => {
    if (!$learner) return false;
    return (
      $learner.anchors.length >= 3 &&
      $learner.readingLevel.trim() !== '' &&
      $learner.currentTopic.trim() !== ''
    );
  }
);

// Helper functions
export function updateLearner(profile: Partial<LearnerProfile>): void {
  learnerStore.update((current) => {
    if (!current) {
      return {
        anchors: [],
        readingLevel: '',
        currentTopic: '',
        ...profile
      };
    }
    return { ...current, ...profile };
  });
}

export function resetLearner(): void {
  learnerStore.set(null);
}
