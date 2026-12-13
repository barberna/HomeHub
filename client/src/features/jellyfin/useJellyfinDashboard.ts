import { useState, useEffect } from 'react';
import { fetchJellyfinStatus, fetchContinueWatching, fetchRecentlyAdded } from './jellyfinApi';
import type { JellyfinStats, JellyfinItem } from './jellyfinApi';

export function useJellyfinDashboard() {
  const [stats, setStats] = useState<JellyfinStats | null>(null);
  const [continueWatching, setContinueWatching] = useState<JellyfinItem[]>([]);
  const [recentlyAdded, setRecentlyAdded] = useState<JellyfinItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDashboard() {
      try {
        const [statsData, resumeData, recentData] = await Promise.all([
          fetchJellyfinStatus(controller.signal),
          fetchContinueWatching(controller.signal),
          fetchRecentlyAdded(controller.signal),
        ]);

        if (controller.signal.aborted) return;
        setStats(statsData);
        setContinueWatching(resumeData.Items || []);
        setRecentlyAdded(recentData.Items || []);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Failed to fetch Jellyfin data');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadDashboard();
    return () => controller.abort();
  }, []);

  return { stats, continueWatching, recentlyAdded, loading, error };
}
