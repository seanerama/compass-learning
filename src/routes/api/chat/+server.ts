import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createProvider } from '$lib/ai/provider';
import type {
	LearnerProfile,
	ConversationTurn,
	UserChoice,
	ErrorResponse,
	ErrorCode
} from '$lib/types';

interface ChatRequestBody {
	profile: LearnerProfile;
	history: ConversationTurn[];
	topic: string;
	userChoice: UserChoice;
}

class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ValidationError';
	}
}

function validateChatRequest(body: unknown): asserts body is ChatRequestBody {
	if (!body || typeof body !== 'object') {
		throw new ValidationError('Invalid request body');
	}

	const { profile, history, topic, userChoice } = body as Record<string, unknown>;

	// Validate profile
	if (!profile || typeof profile !== 'object') {
		throw new ValidationError('Profile is required');
	}
	const p = profile as Record<string, unknown>;
	if (!Array.isArray(p.anchors) || p.anchors.length < 1) {
		throw new ValidationError('At least one anchor is required');
	}
	if (!p.readingLevel || typeof p.readingLevel !== 'string') {
		throw new ValidationError('Reading level is required');
	}
	if (!p.currentTopic || typeof p.currentTopic !== 'string') {
		throw new ValidationError('Current topic is required');
	}

	// Validate history (array, can be empty)
	if (!Array.isArray(history)) {
		throw new ValidationError('History must be an array');
	}

	// Validate topic
	if (!topic || typeof topic !== 'string') {
		throw new ValidationError('Topic is required');
	}

	// Validate userChoice
	if (!userChoice || typeof userChoice !== 'object') {
		throw new ValidationError('User choice is required');
	}
	const uc = userChoice as Record<string, unknown>;
	if (!uc.optionId || !uc.label || !uc.intent) {
		throw new ValidationError('User choice must have optionId, label, and intent');
	}
}

function getErrorMessage(err: unknown): string {
	if (err instanceof ValidationError) {
		return err.message;
	}
	if (err instanceof Error) {
		if (err.message.includes('rate limit')) {
			return 'The AI is busy. Please wait a moment and try again.';
		}
		if (err.message.includes('auth') || err.message.includes('API key')) {
			return 'Something went wrong. Please try again.';
		}
	}
	return 'Something went wrong. Please try again.';
}

function getErrorCode(err: unknown): ErrorCode {
	if (err instanceof ValidationError) return 'VALIDATION_ERROR';
	return 'AI_PROVIDER_ERROR';
}

function getHttpStatus(err: unknown): number {
	if (err instanceof ValidationError) return 400;
	return 500;
}

export const POST: RequestHandler = async ({ request }) => {
	const startTime = Date.now();

	try {
		const body = await request.json();

		// Validate request
		validateChatRequest(body);

		const { profile, history, topic, userChoice } = body;

		console.info(`[INFO] [${new Date().toISOString()}] [chat] Request received for topic: ${topic}`);

		// Call AI provider
		const provider = createProvider();
		const response = await provider.chat({ profile, history, topic, userChoice });

		const duration = Date.now() - startTime;
		console.info(`[INFO] [${new Date().toISOString()}] [chat] Response sent in ${duration}ms`);

		return json(response);
	} catch (err) {
		console.error(`[ERROR] [${new Date().toISOString()}] [chat] Request failed:`, err);

		return json(
			{
				error: true,
				message: getErrorMessage(err),
				code: getErrorCode(err)
			} satisfies ErrorResponse,
			{ status: getHttpStatus(err) }
		);
	}
};
