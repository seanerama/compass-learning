import type { ExtractedContent } from '$lib/types';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';

export type ContentErrorCode =
	| 'FETCH_FAILED'
	| 'NOT_FOUND'
	| 'INVALID_URL'
	| 'PARSE_FAILED'
	| 'NO_CONTENT';

export class ContentExtractionError extends Error {
	constructor(
		message: string,
		public readonly code: ContentErrorCode,
		public readonly url: string
	) {
		super(message);
		this.name = 'ContentExtractionError';
	}
}

/**
 * Validates that a URL is well-formed, uses http/https, and is not a local/private address.
 * @throws ContentExtractionError if validation fails
 */
function validateUrl(url: string): void {
	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		throw new ContentExtractionError('Invalid URL format', 'INVALID_URL', url);
	}

	if (!['http:', 'https:'].includes(parsed.protocol)) {
		throw new ContentExtractionError('URL must be HTTP or HTTPS', 'INVALID_URL', url);
	}

	// Block private/local addresses
	const hostname = parsed.hostname.toLowerCase();
	if (
		hostname === 'localhost' ||
		hostname.startsWith('127.') ||
		hostname.startsWith('192.168.') ||
		hostname.startsWith('10.') ||
		hostname.startsWith('172.16.') ||
		hostname.startsWith('172.17.') ||
		hostname.startsWith('172.18.') ||
		hostname.startsWith('172.19.') ||
		hostname.startsWith('172.20.') ||
		hostname.startsWith('172.21.') ||
		hostname.startsWith('172.22.') ||
		hostname.startsWith('172.23.') ||
		hostname.startsWith('172.24.') ||
		hostname.startsWith('172.25.') ||
		hostname.startsWith('172.26.') ||
		hostname.startsWith('172.27.') ||
		hostname.startsWith('172.28.') ||
		hostname.startsWith('172.29.') ||
		hostname.startsWith('172.30.') ||
		hostname.startsWith('172.31.') ||
		hostname.endsWith('.local')
	) {
		throw new ContentExtractionError('Cannot fetch local URLs', 'INVALID_URL', url);
	}
}

/**
 * Fetches a URL with a timeout.
 * @param url - The URL to fetch
 * @param timeoutMs - Timeout in milliseconds (default: 10000)
 * @returns The fetch Response
 * @throws ContentExtractionError on network errors or timeout
 */
async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

	try {
		const response = await fetch(url, {
			signal: controller.signal,
			headers: {
				'User-Agent': 'CompassLearning/1.0 (Content Extraction)'
			}
		});
		return response;
	} catch (error) {
		if (error instanceof Error && error.name === 'AbortError') {
			throw new ContentExtractionError('Request timed out', 'FETCH_FAILED', url);
		}
		throw new ContentExtractionError('Failed to fetch URL', 'FETCH_FAILED', url);
	} finally {
		clearTimeout(timeoutId);
	}
}

/**
 * Fetches a URL and extracts the main readable content.
 * @param url - The URL to fetch and extract content from
 * @returns Extracted content with title, body, and excerpt
 * @throws ContentExtractionError on fetch or parsing failures
 */
export async function extractContent(url: string): Promise<ExtractedContent> {
	console.info(`[INFO] [${new Date().toISOString()}] [content] Extracting: ${url}`);

	// Validate URL
	validateUrl(url);

	// Fetch URL
	let response: Response;
	try {
		response = await fetchWithTimeout(url);
	} catch (error) {
		console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
		throw error;
	}

	// Handle HTTP errors
	if (!response.ok) {
		const errorMessage =
			response.status === 404 ? 'Page not found' : `Server returned error: ${response.status}`;
		const errorCode = response.status === 404 ? 'NOT_FOUND' : 'FETCH_FAILED';
		const error = new ContentExtractionError(errorMessage, errorCode, url);
		console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
		throw error;
	}

	// Get HTML content
	let html: string;
	try {
		html = await response.text();
	} catch {
		const error = new ContentExtractionError('Failed to read response body', 'PARSE_FAILED', url);
		console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
		throw error;
	}

	// Parse HTML with JSDOM
	let dom: JSDOM;
	try {
		dom = new JSDOM(html, { url });
	} catch {
		const error = new ContentExtractionError('Failed to parse HTML', 'PARSE_FAILED', url);
		console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
		throw error;
	}

	// Extract content with Readability
	const reader = new Readability(dom.window.document);
	const article = reader.parse();

	if (!article || !article.textContent) {
		const error = new ContentExtractionError('No readable content found', 'NO_CONTENT', url);
		console.error(`[ERROR] [${new Date().toISOString()}] [content] Extraction failed:`, error);
		throw error;
	}

	// Build excerpt (first ~200 chars)
	const textContent = article.textContent.trim();
	const excerpt =
		article.excerpt || (textContent.length > 200 ? textContent.slice(0, 200) + '...' : textContent);

	return {
		url,
		title: article.title || 'Untitled',
		content: textContent,
		excerpt
	};
}
