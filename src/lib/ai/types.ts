import type { LearnerProfile, ConversationTurn, UserChoice, AIResponse } from '$lib/types';

export interface AIProvider {
	/**
	 * Send a chat request to the AI and receive a structured response.
	 */
	chat(request: ChatRequest): Promise<AIResponse>;
}

export interface ChatRequest {
	profile: LearnerProfile;
	history: ConversationTurn[];
	topic: string;
	userChoice: UserChoice;
}

// Re-export AIResponse for convenience
export type { AIResponse } from '$lib/types';
