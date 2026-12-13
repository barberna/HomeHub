import request from 'supertest';
import { createApp } from './app.ts';
import { describe, expect, it, vi } from 'vitest';

// Prevent authentication initialization from loading Prisma and email.
vi.mock('./lib/auth.js', () => ({
  auth: {},
}));

// Supply an Express-compatible handler for the mocked authentication.
vi.mock('better-auth/node', () => ({
  toNodeHandler: () =>
    (
      _req: unknown,
      _res: unknown,
      next: () => void,
    ) => next(),
}));

// Prevent setup routes from loading their database dependencies.
vi.mock('./setup/setup-router.js', async () => {
  const { Router } = await import('express');

  return {
    setupRouter: Router(),
  };
});

describe('GET /api/health', () => {
  it('returns healthy API response', async () => {
    const response = await request(createApp()).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ok: true,
      data: {
        status: 'healthy',
      },
    });
  });

  describe('Jellyfin routes', () => {
    it('mounts the stats endpoint under /api/jellyfin', async () => {
      const response = await request(createApp()).get('/api/jellyfin/stats');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        MovieCount: 1420,
        SeriesCount: 84,
        EpisodeCount: 5210,
      });
    });
  });
});
describe('Jellyfin mock lists', () => {
  it('returns playback information for unfinished movies', async () => {
    const { body } = await request(createApp()).get('/api/jellyfin/continue-watching').expect(200);
    expect(body.Items).toHaveLength(2);
    expect(body.Items[0]).toMatchObject({
      Id: 'Mock-1', Name: 'Terminator', Type: 'Movie',
      RunTimeTicks: 8800000000, UserData: { PlaybackPositionTicks: 32000000000 },
    });
  });

  it('returns recent media in display order', async () => {
    const { body } = await request(createApp()).get('/api/jellyfin/recently-added').expect(200);
    expect(body.Items).toHaveLength(4);
    expect(body.Items[0]).toEqual({ Id: 'recent-1', Name: 'Oppenheimer', type: 'Movie' });
    expect(body.Items[1]).toMatchObject({ Id: 'recent-2', type: 'Episode' });
  });
});
