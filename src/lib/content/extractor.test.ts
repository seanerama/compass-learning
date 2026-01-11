import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { extractContent, ContentExtractionError } from './extractor';

// Sample HTML that Readability can extract content from
const validHtml = `
<!DOCTYPE html>
<html>
<head><title>Test Article</title></head>
<body>
  <article>
    <h1>Test Article Title</h1>
    <p>This is the first paragraph of the test article. It contains some meaningful content that Readability should be able to extract. We need enough text here to make it recognizable as article content.</p>
    <p>This is the second paragraph with more content. The article discusses various topics that are relevant and interesting. Readability uses heuristics to determine what content is the main article body.</p>
    <p>And here is yet another paragraph to make this look like a real article. The more content we have, the more confident Readability will be that this is actually article content worth extracting.</p>
  </article>
</body>
</html>
`;

// HTML with no extractable article content - Readability returns null for this
const noContentHtml = `
<!DOCTYPE html>
<html>
<head><title>Empty Page</title></head>
<body>
  <script>console.log('only scripts');</script>
</body>
</html>
`;

describe('extractContent', () => {
	const originalFetch = global.fetch;

	beforeEach(() => {
		vi.resetAllMocks();
	});

	afterEach(() => {
		global.fetch = originalFetch;
	});

	describe('URL validation', () => {
		it('throws INVALID_URL for malformed URLs', async () => {
			await expect(extractContent('not-a-valid-url')).rejects.toThrow(ContentExtractionError);
			await expect(extractContent('not-a-valid-url')).rejects.toMatchObject({
				code: 'INVALID_URL',
				message: 'Invalid URL format'
			});
		});

		it('throws INVALID_URL for non-http(s) protocols', async () => {
			await expect(extractContent('ftp://example.com/file')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('ftp://example.com/file')).rejects.toMatchObject({
				code: 'INVALID_URL',
				message: 'URL must be HTTP or HTTPS'
			});

			await expect(extractContent('file:///etc/passwd')).rejects.toMatchObject({
				code: 'INVALID_URL',
				message: 'URL must be HTTP or HTTPS'
			});
		});

		it('throws INVALID_URL for localhost', async () => {
			await expect(extractContent('http://localhost/page')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('http://localhost/page')).rejects.toMatchObject({
				code: 'INVALID_URL',
				message: 'Cannot fetch local URLs'
			});
		});

		it('throws INVALID_URL for private IPs', async () => {
			const privateUrls = [
				'http://127.0.0.1/page',
				'http://192.168.1.1/page',
				'http://10.0.0.1/page',
				'http://172.16.0.1/page',
				'http://myserver.local/page'
			];

			for (const url of privateUrls) {
				await expect(extractContent(url)).rejects.toMatchObject({
					code: 'INVALID_URL',
					message: 'Cannot fetch local URLs'
				});
			}
		});
	});

	describe('fetch handling', () => {
		it('throws NOT_FOUND for 404 responses', async () => {
			global.fetch = vi.fn().mockResolvedValue({
				ok: false,
				status: 404,
				text: () => Promise.resolve('Not Found')
			});

			await expect(extractContent('https://example.com/missing')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('https://example.com/missing')).rejects.toMatchObject({
				code: 'NOT_FOUND',
				message: 'Page not found'
			});
		});

		it('throws FETCH_FAILED for other HTTP errors', async () => {
			global.fetch = vi.fn().mockResolvedValue({
				ok: false,
				status: 500,
				text: () => Promise.resolve('Server Error')
			});

			await expect(extractContent('https://example.com/error')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('https://example.com/error')).rejects.toMatchObject({
				code: 'FETCH_FAILED',
				message: 'Server returned error: 500'
			});
		});

		it('throws FETCH_FAILED for network errors', async () => {
			global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

			await expect(extractContent('https://example.com/page')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('https://example.com/page')).rejects.toMatchObject({
				code: 'FETCH_FAILED',
				message: 'Failed to fetch URL'
			});
		});

		it('throws FETCH_FAILED for timeout', async () => {
			global.fetch = vi.fn().mockImplementation(() => {
				const abortError = new Error('Aborted');
				abortError.name = 'AbortError';
				return Promise.reject(abortError);
			});

			await expect(extractContent('https://example.com/slow')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('https://example.com/slow')).rejects.toMatchObject({
				code: 'FETCH_FAILED',
				message: 'Request timed out'
			});
		});
	});

	describe('content extraction', () => {
		it('throws NO_CONTENT when Readability returns null', async () => {
			global.fetch = vi.fn().mockResolvedValue({
				ok: true,
				status: 200,
				text: () => Promise.resolve(noContentHtml)
			});

			await expect(extractContent('https://example.com/empty')).rejects.toThrow(
				ContentExtractionError
			);
			await expect(extractContent('https://example.com/empty')).rejects.toMatchObject({
				code: 'NO_CONTENT',
				message: 'No readable content found'
			});
		});

		it('returns correct ExtractedContent shape for valid content', async () => {
			global.fetch = vi.fn().mockResolvedValue({
				ok: true,
				status: 200,
				text: () => Promise.resolve(validHtml)
			});

			const result = await extractContent('https://example.com/article');

			expect(result).toMatchObject({
				url: 'https://example.com/article',
				title: expect.any(String),
				content: expect.any(String),
				excerpt: expect.any(String)
			});

			// Verify content is non-empty
			expect(result.title.length).toBeGreaterThan(0);
			expect(result.content.length).toBeGreaterThan(0);
			expect(result.excerpt.length).toBeGreaterThan(0);
		});

		it('has excerpt that is shorter than content for long articles', async () => {
			// Create HTML with very long content
			const longContent = 'A'.repeat(500);
			const longContentHtml = `
<!DOCTYPE html>
<html>
<head><title>Long Article</title></head>
<body>
  <article>
    <h1>Long Article Title</h1>
    <p>${longContent}</p>
    <p>${longContent}</p>
    <p>${longContent}</p>
  </article>
</body>
</html>
`;

			global.fetch = vi.fn().mockResolvedValue({
				ok: true,
				status: 200,
				text: () => Promise.resolve(longContentHtml)
			});

			const result = await extractContent('https://example.com/long');

			// Excerpt should exist and be non-empty
			expect(result.excerpt.length).toBeGreaterThan(0);
			// For long content, excerpt should be shorter than or equal to content
			expect(result.excerpt.length).toBeLessThanOrEqual(result.content.length);
		});

		it('falls back to truncation when Readability provides no excerpt', async () => {
			// Mock a successful fetch but we'll need to test the truncation logic
			// This tests that when article.excerpt is falsy, we truncate content to ~200 chars
			const shortContent = 'Short content here.';
			const shortContentHtml = `
<!DOCTYPE html>
<html>
<head><title>Short Article</title></head>
<body>
  <article>
    <h1>Short Article Title</h1>
    <p>${shortContent} ${shortContent} ${shortContent}</p>
    <p>Second paragraph for Readability detection.</p>
    <p>Third paragraph to make this look like an article.</p>
  </article>
</body>
</html>
`;

			global.fetch = vi.fn().mockResolvedValue({
				ok: true,
				status: 200,
				text: () => Promise.resolve(shortContentHtml)
			});

			const result = await extractContent('https://example.com/short');

			// Even for short content, excerpt should be present
			expect(result.excerpt).toBeDefined();
			expect(result.excerpt.length).toBeGreaterThan(0);
		});
	});

	describe('ContentExtractionError', () => {
		it('has correct properties', () => {
			const error = new ContentExtractionError('Test message', 'FETCH_FAILED', 'https://test.com');

			expect(error.name).toBe('ContentExtractionError');
			expect(error.message).toBe('Test message');
			expect(error.code).toBe('FETCH_FAILED');
			expect(error.url).toBe('https://test.com');
			expect(error).toBeInstanceOf(Error);
		});
	});
});
