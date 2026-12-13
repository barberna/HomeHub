export const mockLibrary = {
  stats: {
    MovieCount: 1420,
    SeriesCount: 84,
    EpisodeCount: 5210,
  },
  continueWatching: {
    Items: [
      {
        Id: 'Mock-1',
        Name: 'Terminator',
        Type: 'Movie',
        RunTimeTicks: 8800000000,
        UserData: { PlaybackPositionTicks: 32000000000 },
      },
      {
        Id: 'Mock-2',
        Name: 'Jason Bourne',
        Type: 'Movie',
        RunTimeTicks: 8800000000,
        UserData: { PlaybackPositionTicks: 52000000000 },
      },
    ],
  },
  recentlyAdded: {
    Items: [
      { Id: 'recent-1', Name: 'Oppenheimer', type: 'Movie' },
      { Id: 'recent-2', Name: 'Gilmore Girls - S01E09', type: 'Episode' },
      { Id: 'recent-3', Name: 'Spiderman', type: 'Movie' },
      { Id: 'recent-4', Name: 'Batman: The Dark Knite', type: 'Movie' },
    ],
  },
};
