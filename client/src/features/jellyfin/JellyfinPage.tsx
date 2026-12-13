import { useJellyfinDashboard } from './useJellyfinDashboard';
import { StatsBar } from './StatsBar';
import jellyfinLogo from '../../assets/jellyfin.png';
import jellyseerrLogo from '../../assets/jellyseerr.png';
import { PageHeader } from '../../shared/ui/Ui';
import moviePlaceholder from '../../assets/movie-placeholder.png';

export default function JellyfinDashboard() {
  const { stats, continueWatching, recentlyAdded, loading, error } = useJellyfinDashboard();
  const calculateProgress = (position?: number, runtime?: number) => {
    if (!position || !runtime || runtime <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((position / runtime) * 100)));
  };

  const handleLaunchTheater = () => {
    window.open('http://dashboard.local', '_blank', 'noopener,noreferrer');
  };

  const handleLaunchRequester = () => {
    window.open('http://dashboard.local', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="jellyfin-dashboard">
      <PageHeader
        eyebrow="Media library"
        title="Movie & TV Library"
        description="Enjoy your personal media library"
        actions={null}
      />
      <div className="jellyfin-launchers">
        <div className="launcher">
          <div className="launcher-logo">
            <img src={jellyfinLogo} alt="" />
          </div>
          <div className="launcher-content">
            <h3>Jellyfin Launcher</h3>
            <p>Explore the current library of movies and TV shows</p>
            <button type="button" className="button primary" onClick={handleLaunchTheater}>
              Launch Jellyfin
            </button>
          </div>
        </div>
        <div className="launcher">
          <div className="launcher-logo">
            <img src={jellyseerrLogo} alt="" />
          </div>
          <div className="launcher-content">
            <h3>Jellyseerr Launcher</h3>
            <p>Discover and request new movies and TV shows</p>
            <button type="button" className="button primary" onClick={handleLaunchRequester}>
              Launch Jellyseerr
            </button>
          </div>
        </div>
      </div>

      <div className="jellyfin-data-container">
        {loading && <p role="status">Loading Jellyfin library…</p>}
        {error && <p role="alert">{error}. Check that the HomeHub server is running.</p>}
        {!loading && !error && continueWatching.length === 0 && recentlyAdded.length === 0 && (
          <p>No media to show yet.</p>
        )}

        {stats && (
          <div className="jellyfin-stats">
            <StatsBar title="Movie Count" stat={stats.MovieCount || 0} />
            <StatsBar title="TV Series" stat={stats.SeriesCount || 0} />
            <StatsBar title="Total Episodes" stat={stats.EpisodeCount || 0} />
          </div>
        )}

        {continueWatching.length > 0 && (
          <div className="jellyfin-continue-watching">
            <h3 className="media-section-title">Continue Watching</h3>
            <div className="continue-watching">
              {continueWatching.map((item) => {
                const progress = calculateProgress(
                  item.UserData?.PlaybackPositionTicks,
                  item.RunTimeTicks,
                );
                return (
                  <div className="continue-watching-card" key={item.Id}>
                    <img src={moviePlaceholder} alt={item.Name} />

                    <div>
                      <progress
                        value={progress}
                        max={100}
                        aria-label={`${item.Name} playback progress`}
                      />
                    </div>
                    <div>{item.Name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {recentlyAdded.length > 0 && (
          <div>
            <h3 className="media-section-title">Recently Added</h3>
            <div className="recently-added-container">
              {recentlyAdded.map((item) => {
                return (
                  <div className="recently-added-card" key={item.Id}>
                    <img src={moviePlaceholder} alt={item.Name} />

                    <div>{item.Name}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
