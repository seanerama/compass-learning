import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { extractContent, ContentExtractionError, type ContentErrorCode } from '$lib/content/extractor';
import type { ErrorResponse } from '$lib/types';

function getContentErrorMessage(code: ContentErrorCode): string {
	switch (code) {
		case 'INVALID_URL':
			return 'Please enter a valid URL.';
		case 'NOT_FOUND':
			return 'Could not find content at that URL.';
		case 'NO_CONTENT':
			return 'No readable content found on that page.';
		default:
			return 'Could not fetch content from URL. Please check the link and try again.';
	}
}

export const POST: RequestHandler = async ({ request }) => {
	const startTime = Date.now();

	try {
		const body = await request.json();

		// Validate request
		if (!body.url || typeof body.url !== 'string') {
			return json(
				{
					error: true,
					message: 'Please provide a URL.',
					code: 'VALIDATION_ERROR'
				} satisfies ErrorResponse,
				{ status: 400 }
			);
		}

		console.info(`[INFO] [${new Date().toISOString()}] [fetch-url] Extracting: ${body.url}`);

		const content = await extractContent(body.url);

		const duration = Date.now() - startTime;
		console.info(
			`[INFO] [${new Date().toISOString()}] [fetch-url] Extracted: ${content.title} in ${duration}ms`
		);

		return json(content);
	} catch (err) {
		console.error(`[ERROR] [${new Date().toISOString()}] [fetch-url] Failed:`, err);

		if (err instanceof ContentExtractionError) {
			return json(
				{
					error: true,
					message: getContentErrorMessage(err.code),
					code: 'CONTENT_FETCH_ERROR'
				} satisfies ErrorResponse,
				{ status: 400 }
			);
		}

		return json(
			{
				error: true,
				message: 'Something went wrong. Please try again.',
				code: 'UNKNOWN_ERROR'
			} satisfies ErrorResponse,
			{ status: 500 }
		);
	}
};
