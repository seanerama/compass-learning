// Learner Profile
export interface LearnerProfile {
	anchors: string[]; // Min 3, things learner knows well
	readingLevel: string; // Free text
	currentTopic: string; // What they're learning
}

// Conversation
export interface ConversationTurn {
	role: 'user' | 'assistant';
	content: string;
	options?: Option[]; // Only for assistant turns
	userChoice?: UserChoice; // Only for user turns
}

export interface Option {
	id: string;
	label: string;
	intent: OptionIntent;
}

export type OptionIntent =
	| 'go_deeper'
	| 'zoom_out'
	| 'example'
	| 'different_angle'
	| 'use_anchor'
	| 'explore_prerequisite'
	| 'continue'
	| 'start_over';

export interface UserChoice {
	optionId: string;
	label: string;
	intent: OptionIntent;
}

// AI Response
export interface AIResponse {
	explanation: string;
	checkIn?: string;
	options: Option[];
}

// URL Content
export interface ExtractedContent {
	url: string;
	title: string;
	content: string;
	excerpt: string;
}

// API Error Response
export interface ErrorResponse {
	error: true;
	message: string;
	code: ErrorCode;
}

export type ErrorCode =
	| 'AI_PROVIDER_ERROR'
	| 'CONTENT_FETCH_ERROR'
	| 'VALIDATION_ERROR'
	| 'UNKNOWN_ERROR';
