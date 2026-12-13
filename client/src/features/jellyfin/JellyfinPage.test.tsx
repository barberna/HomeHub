import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import JellyfinDashboard from './JellyfinPage';

function renderLibrary(resume: unknown[], recent: unknown[], status = 200) {
  const replies: Record<string, unknown> = {
    '/api/jellyfin/stats': { MovieCount: 3, SeriesCount: 1, EpisodeCount: 12 },
    '/api/jellyfin/continue-watching': { Items: resume },
    '/api/jellyfin/recently-added': { Items: recent },
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => Response.json(replies[url], { status })),
  );
  return render(<JellyfinDashboard />);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Jellyfin dashboard', () => {
  it('shows the empty state only after loading', async () => {
    renderLibrary([], []);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByText('No media to show yet.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('displays both lists and caps playback at 100 percent', async () => {
    renderLibrary(
      [{ Id: '1', Name: 'First', RunTimeTicks: 10, UserData: { PlaybackPositionTicks: 20 } }],
      [{ Id: '2', Name: 'Second' }],
    );
    expect(await screen.findByText('Second')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'First playback progress' })).toHaveValue(100);
  });

  it('shows only Recently Added when Continue Watching is empty', async () => {
    renderLibrary([], [{ Id: '1', Name: 'New arrival' }]);
    expect(await screen.findByText('New arrival')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recently Added' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Continue Watching' })).toBeNull();
    expect(screen.queryByText('No media to show yet.')).toBeNull();
  });

  it.each([
    { runtime: 3, expected: 67 },
    { runtime: 0, expected: 0 },
    { runtime: undefined, expected: 0 },
  ])(
    'shows $expected% playback for 2 ticks with runtime $runtime',
    async ({ runtime, expected }) => {
      renderLibrary(
        [{ Id: '1', Name: 'First', RunTimeTicks: runtime, UserData: { PlaybackPositionTicks: 2 } }],
        [],
      );
      const progress = await screen.findByRole('progressbar', { name: 'First playback progress' });
      expect(progress).toHaveValue(expected);
      expect(screen.queryByText('No media to show yet.')).toBeNull();
    },
  );

  it('reports an unavailable server without claiming the library is empty', async () => {
    renderLibrary([], [], 503);
    expect(await screen.findByRole('alert')).toHaveTextContent('503');
    expect(screen.queryByText('No media to show yet.')).toBeNull();
  });

  it('cancels all three requests when leaving the page', () => {
    const signals: AbortSignal[] = [];
    vi.stubGlobal('fetch', (_url: string, { signal }: RequestInit) => {
      if (signal) signals.push(signal);
      return new Promise(() => {});
    });
    render(<JellyfinDashboard />).unmount();
    expect(signals).toHaveLength(3);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
  });
});
