import axios from 'axios';
import { mockLibrary } from './jellyfin.mock.js';

// Keep the dashboard on fixtures until live account mapping is available.
const USE_MOCK = true;
const jellyfinClient = axios.create({
  baseURL: process.env.JELLYFIN_URL || 'http://localhost:8096',
  headers: {
    Authorization: `MediaBrowser Token="${process.env.JELLYFIN_API_KEY}"`,
    'Content-Type': 'application/json',
  },
});

const paths = {
  stats: '/Items/Counts',
  continueWatching: '/Users/Admin/Items/Resume?Limit=12',
  recentlyAdded: '/Users/Admin/LatestMedia?Limit=12',
};

export async function fetchLibrary(section: keyof typeof paths): Promise<unknown> {
  if (USE_MOCK) return mockLibrary[section];
  const response = await jellyfinClient.get<unknown>(paths[section]);
  return response.data;
}
