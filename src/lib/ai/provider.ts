import { AI_PROVIDER } from '$env/static/private';
import type { AIProvider } from './types';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';

export type ProviderType = 'openai' | 'anthropic';

/**
 * Creates an AI provider instance by name.
 * Useful for testing and manual provider selection.
 * @param providerName - The name of the provider ('openai' or 'anthropic')
 * @returns AIProvider instance
 * @throws Error if providerName is invalid
 */
export function createProviderByName(providerName: string): AIProvider {
	console.info(`[INFO] [${new Date().toISOString()}] [ai] Using provider: ${providerName}`);

	switch (providerName) {
		case 'openai':
			return new OpenAIProvider();
		case 'anthropic':
			return new AnthropicProvider();
		default:
			throw new Error(`Unknown AI provider: ${providerName}. Expected 'openai' or 'anthropic'.`);
	}
}

/**
 * Creates an AI provider instance based on AI_PROVIDER env var.
 * @returns AIProvider instance (OpenAI or Anthropic)
 * @throws Error if AI_PROVIDER is not set or invalid
 */
export function createProvider(): AIProvider {
	return createProviderByName(AI_PROVIDER);
}

// Re-export types for convenience
export type { AIProvider, ChatRequest } from './types';
