import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

// Helper to create mock NextRequest
function createMockRequest(
  path: string,
  options: {
    headers?: Record<string, string>;
    searchParams?: Record<string, string>;
  } = {}
): NextRequest {
  const url = new URL(path, 'http://localhost:3000');
  
  if (options.searchParams) {
    Object.entries(options.searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const headers = new Headers(options.headers || {});
  
  return new NextRequest(url, { headers });
}

// Helper to load middleware with fresh env vars
async function loadMiddleware() {
  vi.resetModules();
  const { middleware } = await import('../middleware');
  return middleware;
}

describe('Middleware', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    // Clear all env vars we care about
    delete process.env.AI_NEWS_API_KEY;
    delete process.env.ALLOWED_IPS;
    delete process.env.BASIC_AUTH;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('Public paths', () => {
    it('allows access to /api/health without authentication', async () => {
      process.env.AI_NEWS_API_KEY = 'test-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/health');
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('allows access to /api/health/status without authentication', async () => {
      process.env.AI_NEWS_API_KEY = 'test-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/health/status');
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });
  });

  describe('Protected API paths', () => {
    it('rejects requests without API key when protection is enabled', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).toBe(401);
    });

    it('accepts requests with valid x-api-key header', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 
          'x-api-key': 'secret-key',
          'x-forwarded-for': '1.2.3.4'
        }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('accepts requests with valid Authorization Bearer token', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 
          'authorization': 'Bearer secret-key',
          'x-forwarded-for': '1.2.3.4'
        }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('accepts requests with valid api_key query parameter', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        searchParams: { api_key: 'secret-key' },
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('rejects requests with invalid API key', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 
          'x-api-key': 'wrong-key',
          'x-forwarded-for': '1.2.3.4'
        }
      });
      const response = middleware(request);
      
      expect(response.status).toBe(401);
    });
  });

  describe('Development mode (no API key)', () => {
    it('allows all requests when AI_NEWS_API_KEY is not set', async () => {
      delete process.env.AI_NEWS_API_KEY;
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });
  });

  describe('IP allowlist', () => {
    it('allows requests from allowlisted IPs', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      process.env.ALLOWED_IPS = '1.2.3.4,5.6.7.8';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('allows requests from localhost', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/digest', {
        headers: { 'x-forwarded-for': '127.0.0.1' }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });
  });

  describe('Basic auth for frontend', () => {
    // Note: BASIC_AUTH is read at runtime inside the middleware function,
    // so we need to test it differently - the env var must be set before
    // each request, not just before module load
    
    it('allows frontend access without basic auth when not configured', async () => {
      delete process.env.BASIC_AUTH;
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });

    it('accepts valid basic auth credentials when configured', async () => {
      process.env.BASIC_AUTH = 'admin:password';
      const middleware = await loadMiddleware();
      
      const credentials = Buffer.from('admin:password').toString('base64');
      const request = createMockRequest('/', {
        headers: { 
          'authorization': `Basic ${credentials}`,
          'x-forwarded-for': '1.2.3.4'
        }
      });
      const response = middleware(request);
      
      expect(response.status).not.toBe(401);
    });
  });

  describe('Protected paths', () => {
    it('protects /api/articles', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/articles', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).toBe(401);
    });

    it('protects /api/scrape', async () => {
      process.env.AI_NEWS_API_KEY = 'secret-key';
      const middleware = await loadMiddleware();
      
      const request = createMockRequest('/api/scrape', {
        headers: { 'x-forwarded-for': '1.2.3.4' }
      });
      const response = middleware(request);
      
      expect(response.status).toBe(401);
    });
  });
});
