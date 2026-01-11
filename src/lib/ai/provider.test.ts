import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { AIResponse } from '$lib/types';

// Mock fs for reading the companion.md file
vi.mock('fs', () => ({
	readFileSync: vi.fn(() => '# Mock System Prompt')
}));

describe('AI Provider Factory', () => {
	beforeEach(() => {
		vi.resetModules();
		// Set up mock environment variables
		process.env.OPENAI_API_KEY = 'test-openai-key';
		process.env.ANTHROPIC_API_KEY = 'test-anthropic-key';
	});

	afterEach(() => {
		vi.clearAllMocks();
		delete process.env.OPENAI_API_KEY;
		delete process.env.ANTHROPIC_API_KEY;
	});

	describe('createProviderByName', () => {
		it('returns OpenAI provider when provider name is openai', async () => {
			const { createProviderByName } = await import('./provider');
			const provider = createProviderByName('openai');

			expect(provider).toBeDefined();
			expect(provider.chat).toBeDefined();
		});

		it('returns Anthropic provider when provider name is anthropic', async () => {
			const { createProviderByName } = await import('./provider');
			const provider = createProviderByName('anthropic');

			expect(provider).toBeDefined();
			expect(provider.chat).toBeDefined();
		});

		it('throws on invalid provider name', async () => {
			const { createProviderByName } = await import('./provider');

			expect(() => createProviderByName('invalid-provider')).toThrow(
				"Unknown AI provider: invalid-provider. Expected 'openai' or 'anthropic'."
			);
		});
	});
});

describe('OpenAI Provider', () => {
	beforeEach(() => {
		vi.resetModules();
		process.env.OPENAI_API_KEY = 'test-openai-key';
	});

	afterEach(() => {
		vi.clearAllMocks();
		delete process.env.OPENAI_API_KEY;
	});

	it('throws if OPENAI_API_KEY is not set', async () => {
		delete process.env.OPENAI_API_KEY;

		const { OpenAIProvider } = await import('./openai');

		expect(() => new OpenAIProvider()).toThrow('OPENAI_API_KEY environment variable is not set');
	});

	it('parses tool response correctly into AIResponse shape', async () => {
		const mockResponse = {
			choices: [
				{
					message: {
						tool_calls: [
							{
								type: 'function',
								function: {
									name: 'respond_to_learner',
									arguments: JSON.stringify({
										explanation: 'Test explanation',
										checkIn: 'Does this make sense?',
										options: [
											{ id: '1', label: 'Go deeper', intent: 'go_deeper' },
											{ id: '2', label: 'Try another angle', intent: 'different_angle' }
										]
									})
								}
							}
						]
					}
				}
			]
		};

		// Mock OpenAI client
		vi.doMock('openai', () => ({
			default: class MockOpenAI {
				chat = {
					completions: {
						create: vi.fn().mockResolvedValue(mockResponse)
					}
				};
			}
		}));

		const { OpenAIProvider } = await import('./openai');
		const provider = new OpenAIProvider();

		const result = await provider.chat({
			profile: {
				anchors: ['cooking', 'gaming'],
				readingLevel: 'high school',
				currentTopic: 'photosynthesis'
			},
			history: [],
			topic: 'photosynthesis',
			userChoice: {
				optionId: '1',
				label: 'Tell me more',
				intent: 'go_deeper'
			}
		});

		expect(result).toMatchObject<AIResponse>({
			explanation: 'Test explanation',
			checkIn: 'Does this make sense?',
			options: [
				{ id: '1', label: 'Go deeper', intent: 'go_deeper' },
				{ id: '2', label: 'Try another angle', intent: 'different_angle' }
			]
		});
	});
});

describe('Anthropic Provider', () => {
	beforeEach(() => {
		vi.resetModules();
		process.env.ANTHROPIC_API_KEY = 'test-anthropic-key';
	});

	afterEach(() => {
		vi.clearAllMocks();
		delete process.env.ANTHROPIC_API_KEY;
	});

	it('throws if ANTHROPIC_API_KEY is not set', async () => {
		delete process.env.ANTHROPIC_API_KEY;

		const { AnthropicProvider } = await import('./anthropic');

		expect(() => new AnthropicProvider()).toThrow(
			'ANTHROPIC_API_KEY environment variable is not set'
		);
	});

	it('parses tool use block correctly into AIResponse shape', async () => {
		const mockResponse = {
			content: [
				{
					type: 'tool_use',
					name: 'respond_to_learner',
					input: {
						explanation: 'Test explanation from Claude',
						checkIn: 'Following along?',
						options: [
							{ id: '1', label: 'Explore more', intent: 'go_deeper' },
							{ id: '2', label: 'Show an example', intent: 'example' }
						]
					}
				}
			]
		};

		// Mock Anthropic client
		vi.doMock('@anthropic-ai/sdk', () => ({
			default: class MockAnthropic {
				messages = {
					create: vi.fn().mockResolvedValue(mockResponse)
				};
			}
		}));

		const { AnthropicProvider } = await import('./anthropic');
		const provider = new AnthropicProvider();

		const result = await provider.chat({
			profile: {
				anchors: ['cooking', 'gaming'],
				readingLevel: 'high school',
				currentTopic: 'photosynthesis'
			},
			history: [],
			topic: 'photosynthesis',
			userChoice: {
				optionId: '1',
				label: 'Tell me more',
				intent: 'go_deeper'
			}
		});

		expect(result).toMatchObject<AIResponse>({
			explanation: 'Test explanation from Claude',
			checkIn: 'Following along?',
			options: [
				{ id: '1', label: 'Explore more', intent: 'go_deeper' },
				{ id: '2', label: 'Show an example', intent: 'example' }
			]
		});
	});
});
