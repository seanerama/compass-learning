import { writable, get } from 'svelte/store';
import type { ConversationTurn, UserChoice, AIResponse } from '$lib/types';

const MAX_TURNS = 15;

export const conversationStore = writable<ConversationTurn[]>([]);

export function addUserTurn(choice: UserChoice): void {
  conversationStore.update((history) => {
    const newTurn: ConversationTurn = {
      role: 'user',
      content: choice.label,
      userChoice: choice
    };

    const updated = [...history, newTurn];
    // Keep only last MAX_TURNS
    return updated.slice(-MAX_TURNS);
  });
}

export function addAssistantTurn(response: AIResponse): void {
  conversationStore.update((history) => {
    const newTurn: ConversationTurn = {
      role: 'assistant',
      content: response.explanation,
      options: response.options
    };

    const updated = [...history, newTurn];
    return updated.slice(-MAX_TURNS);
  });
}

export function getHistory(maxTurns = MAX_TURNS): ConversationTurn[] {
  return get(conversationStore).slice(-maxTurns);
}

export function clearConversation(): void {
  conversationStore.set([]);
}
