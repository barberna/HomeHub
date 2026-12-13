import { Router, type RequestHandler } from 'express';
import { fetchLibrary } from './jellyfin.service.js';

const router = Router();
// The existing endpoints expose different failure strings. Keep those responses stable.
function libraryHandler(
  section: Parameters<typeof fetchLibrary>[0],
  message: string,
): RequestHandler {
  return async (_req, res) => {
    try {
      res.json(await fetchLibrary(section));
    } catch {
      res.status(500).json({ error: message });
    }
  };
}
router.get('/stats', libraryHandler('stats', 'Faled connecting to jellyfin core'));
router.get(
  '/continue-watching',
  libraryHandler('continueWatching', 'Faled connecting to jellyfin core'),
);
router.get(
  '/recently-added',
  libraryHandler('recentlyAdded', 'Failed to connecting to jellyfin core'),
);
export default router;
