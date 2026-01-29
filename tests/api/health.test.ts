import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../../app/api/health/route';

describe('Health API', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T10:30:00Z'));
  });

  it('returns a healthy status', async () => {
    const response = await GET();
    const data = await response.json();

    expect(data.status).toBe('healthy');
  });

  it('includes a timestamp', async () => {
    const response = await GET();
    const data = await response.json();

    expect(data.timestamp).toBe('2024-01-15T10:30:00.000Z');
  });

  it('includes uptime', async () => {
    const response = await GET();
    const data = await response.json();

    expect(typeof data.uptime).toBe('number');
    expect(data.uptime).toBeGreaterThanOrEqual(0);
  });

  it('includes version', async () => {
    const response = await GET();
    const data = await response.json();

    expect(data.version).toBeDefined();
    expect(typeof data.version).toBe('string');
  });

  it('includes services status', async () => {
    const response = await GET();
    const data = await response.json();

    expect(data.services).toBeDefined();
    expect(data.services.database).toBe('sqlite');
    expect(data.services.scraper).toBe('operational');
  });

  it('returns JSON content type', async () => {
    const response = await GET();
    
    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it('returns 200 status code', async () => {
    const response = await GET();
    
    expect(response.status).toBe(200);
  });
});
