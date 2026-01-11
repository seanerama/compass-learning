import OpenAI from 'openai';
import type { ChatCompletionMessageParam, ChatCompletionTool } from 'openai/resources/chat/completions';
import type { AIProvider, ChatRequest } from './types';
import type { AIResponse, OptionIntent } from '$lib/types';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SYSTEM_PROMPT = readFileSync(join(__dirname, 'prompts/companion.md'), 'utf-8');

const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o';

const respondToLearnerTool: ChatCompletionTool = {
	type: 'function',
	function: {
		name: 'respond_to_learner',
		description: 'Respond to the learner with an explanation and options',
		parameters: {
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
	}
};

export class OpenAIProvider implements AIProvider {
	private client: OpenAI;

	constructor() {
		const apiKey = process.env.OPENAI_API_KEY;
		if (!apiKey) {
			throw new Error('OPENAI_API_KEY environment variable is not set');
		}
		this.client = new OpenAI({ apiKey });
	}

	async chat(request: ChatRequest): Promise<AIResponse> {
		const startTime = Date.now();
		console.info(`[INFO] [${new Date().toISOString()}] [ai] OpenAI chat request started`);

		const messages = this.buildMessages(request);

		try {
			const response = await this.client.chat.completions.create({
				model: OPENAI_MODEL,
				messages,
				tools: [respondToLearnerTool],
				tool_choice: { type: 'function', function: { name: 'respond_to_learner' } }
			});

			const toolCall = response.choices[0]?.message?.tool_calls?.[0];
			if (!toolCall || toolCall.type !== 'function' || toolCall.function.name !== 'respond_to_learner') {
				throw new Error('OpenAI did not return expected tool call');
			}

			const result = JSON.parse(toolCall.function.arguments) as AIResponse;

			// Validate and ensure proper typing on options
			const validatedOptions = result.options.map((opt, index) => ({
				id: opt.id || String(index + 1),
				label: opt.label,
				intent: opt.intent as OptionIntent
			}));

			const elapsed = Date.now() - startTime;
			console.info(
				`[INFO] [${new Date().toISOString()}] [ai] OpenAI chat completed in ${elapsed}ms`
			);

			return {
				explanation: result.explanation,
				checkIn: result.checkIn,
				options: validatedOptions
			};
		} catch (error) {
			console.error(`[ERROR] [${new Date().toISOString()}] [ai] OpenAI request failed:`, error);
			throw error;
		}
	}

	private buildMessages(request: ChatRequest): ChatCompletionMessageParam[] {
		const { profile, history, topic, userChoice } = request;

		const systemContent = `${SYSTEM_PROMPT}

## Current Session Context

**Learner's Anchors (topics they know well):**
${profile.anchors.map((a) => `- ${a}`).join('\n')}

**Reading Level:** ${profile.readingLevel}

**Current Topic:** ${topic}`;

		const messages: ChatCompletionMessageParam[] = [{ role: 'system', content: systemContent }];

		// Add conversation history
		for (const turn of history) {
			if (turn.role === 'assistant') {
				messages.push({
					role: 'assistant',
					content: turn.content
				});
			} else {
				messages.push({
					role: 'user',
					content: turn.content
				});
			}
		}

		// Add current user choice
		messages.push({
			role: 'user',
			content: `The learner clicked: "${userChoice.label}" (intent: ${userChoice.intent})`
		});

		return messages;
	}
}
