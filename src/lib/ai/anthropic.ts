import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam, Tool } from '@anthropic-ai/sdk/resources/messages';
import type { AIProvider, ChatRequest } from './types';
import type { AIResponse, OptionIntent } from '$lib/types';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SYSTEM_PROMPT = readFileSync(join(__dirname, 'prompts/companion.md'), 'utf-8');

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022';

const respondToLearnerTool: Tool = {
	name: 'respond_to_learner',
	description: 'Respond to the learner with an explanation and options',
	input_schema: {
		type: 'object',
		properties: {
			explanation: {
				type: 'string',
				description: 'The main explanation content (markdown supported)'
			},
			checkIn: {
				type: 'string',
				description: 'Optional check-in question to see if learner is following'
			},
			options: {
				type: 'array',
				items: {
					type: 'object',
					properties: {
						id: { type: 'string' },
						label: { type: 'string' },
						intent: {
							type: 'string',
							enum: [
								'go_deeper',
								'zoom_out',
								'example',
								'different_angle',
								'use_anchor',
								'explore_prerequisite',
								'continue',
								'start_over'
							]
						}
					},
					required: ['id', 'label', 'intent']
				},
				minItems: 2,
				maxItems: 5
			}
		},
		required: ['explanation', 'options']
	}
};

export class AnthropicProvider implements AIProvider {
	private client: Anthropic;

	constructor() {
		const apiKey = process.env.ANTHROPIC_API_KEY;
		if (!apiKey) {
			throw new Error('ANTHROPIC_API_KEY environment variable is not set');
		}
		this.client = new Anthropic({ apiKey });
	}

	async chat(request: ChatRequest): Promise<AIResponse> {
		const startTime = Date.now();
		console.info(`[INFO] [${new Date().toISOString()}] [ai] Anthropic chat request started`);

		const { system, messages } = this.buildMessages(request);

		try {
			const response = await this.client.messages.create({
				model: ANTHROPIC_MODEL,
				max_tokens: 4096,
				system,
				messages,
				tools: [respondToLearnerTool],
				tool_choice: { type: 'tool', name: 'respond_to_learner' }
			});

			// Find the tool use block
			const toolUseBlock = response.content.find((block) => block.type === 'tool_use');
			if (!toolUseBlock || toolUseBlock.type !== 'tool_use') {
				throw new Error('Anthropic did not return expected tool use block');
			}

			const result = toolUseBlock.input as AIResponse;

			// Validate and ensure proper typing on options
			const validatedOptions = result.options.map((opt, index) => ({
				id: opt.id || String(index + 1),
				label: opt.label,
				intent: opt.intent as OptionIntent
			}));

			const elapsed = Date.now() - startTime;
			console.info(
				`[INFO] [${new Date().toISOString()}] [ai] Anthropic chat completed in ${elapsed}ms`
			);

			return {
				explanation: result.explanation,
				checkIn: result.checkIn,
				options: validatedOptions
			};
		} catch (error) {
			console.error(`[ERROR] [${new Date().toISOString()}] [ai] Anthropic request failed:`, error);
			throw error;
		}
	}

	private buildMessages(request: ChatRequest): { system: string; messages: MessageParam[] } {
		const { profile, history, topic, userChoice } = request;

		const system = `${SYSTEM_PROMPT}

## Current Session Context

**Learner's Anchors (topics they know well):**
${profile.anchors.map((a) => `- ${a}`).join('\n')}

**Reading Level:** ${profile.readingLevel}

**Current Topic:** ${topic}`;

		const messages: MessageParam[] = [];

		// Add conversation history
		for (const turn of history) {
			messages.push({
				role: turn.role === 'assistant' ? 'assistant' : 'user',
				content: turn.content
			});
		}

		// Add current user choice
		messages.push({
			role: 'user',
			content: `The learner clicked: "${userChoice.label}" (intent: ${userChoice.intent})`
		});

		return { system, messages };
	}
}
