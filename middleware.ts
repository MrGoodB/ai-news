import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// API Key for protecting endpoints
const API_KEY = process.env.AI_NEWS_API_KEY;

// IP allowlist (optional - add your IPs)
const ALLOWED_IPS = process.env.ALLOWED_IPS?.split(',') || [];

// Paths that require authentication
const PROTECTED_API_PATHS = [
  '/api/digest',
  '/api/articles',
  '/api/scrape',
];

// Paths that are always public
const PUBLIC_PATHS = [
  '/api/health',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
             request.headers.get('x-real-ip') || 
             'unknown';

  // Health endpoint is always public
  if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check if protection is enabled
  if (!API_KEY) {
    // No API key configured = development mode, allow all
    return NextResponse.next();
  }

  // Check IP allowlist first (if configured)
  if (ALLOWED_IPS.length > 0 && ALLOWED_IPS.includes(ip)) {
    return NextResponse.next();
  }

  // Localhost always allowed
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') {
    return NextResponse.next();
  }

  // API routes require authentication
  if (PROTECTED_API_PATHS.some(path => pathname.startsWith(path))) {
    const authHeader = request.headers.get('authorization');
    const apiKeyHeader = request.headers.get('x-api-key');
    const apiKeyQuery = request.nextUrl.searchParams.get('api_key');

    const providedKey = apiKeyHeader || 
                        apiKeyQuery || 
                        authHeader?.replace('Bearer ', '');

    if (providedKey !== API_KEY) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Valid API key required' },
        { status: 401 }
      );
    }
  }

  // Frontend pages - check for basic auth or session (optional)
  if (!pathname.startsWith('/api')) {
    // Option 1: Allow frontend but protect with basic auth via env
    const basicAuth = process.env.BASIC_AUTH; // format: "user:pass"
    
    if (basicAuth) {
      const authHeader = request.headers.get('authorization');
      
      if (!authHeader?.startsWith('Basic ')) {
        return new NextResponse('Authentication required', {
          status: 401,
          headers: { 'WWW-Authenticate': 'Basic realm="AI News Dashboard"' }
        });
      }

      const base64Credentials = authHeader.split(' ')[1];
      const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
      
      if (credentials !== basicAuth) {
        return new NextResponse('Invalid credentials', {
          status: 401,
          headers: { 'WWW-Authenticate': 'Basic realm="AI News Dashboard"' }
        });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except static files
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
