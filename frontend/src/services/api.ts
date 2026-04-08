const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${BACKEND_URL}/api`;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // Tracks
  async getTracks(userId?: string) {
    const query = userId ? `?user_id=${userId}` : '';
    return this.request(`/tracks${query}`);
  }

  async createTrack(track: any) {
    return this.request('/tracks', {
      method: 'POST',
      body: JSON.stringify(track),
    });
  }

  async updateTrack(trackId: string, updates: any) {
    return this.request(`/tracks/${trackId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTrack(trackId: string) {
    return this.request(`/tracks/${trackId}`, {
      method: 'DELETE',
    });
  }

  async recordPlay(trackId: string, userId: string, duration: number = 0) {
    return this.request(`/tracks/${trackId}/play?user_id=${userId}&duration=${duration}`, {
      method: 'POST',
    });
  }

  async toggleFavorite(trackId: string) {
    return this.request(`/tracks/${trackId}/favorite`, {
      method: 'POST',
    });
  }

  // Playlists
  async getPlaylists(userId?: string) {
    const query = userId ? `?user_id=${userId}` : '';
    return this.request(`/playlists${query}`);
  }

  async getPlaylist(playlistId: string) {
    return this.request(`/playlists/${playlistId}`);
  }

  async createPlaylist(playlist: { name: string; description?: string; tracks?: string[] }) {
    return this.request('/playlists', {
      method: 'POST',
      body: JSON.stringify(playlist),
    });
  }

  async updatePlaylist(playlistId: string, updates: any) {
    return this.request(`/playlists/${playlistId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deletePlaylist(playlistId: string) {
    return this.request(`/playlists/${playlistId}`, {
      method: 'DELETE',
    });
  }

  async addTrackToPlaylist(playlistId: string, trackId: string) {
    return this.request(`/playlists/${playlistId}/tracks/${trackId}`, {
      method: 'POST',
    });
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string) {
    return this.request(`/playlists/${playlistId}/tracks/${trackId}`, {
      method: 'DELETE',
    });
  }

  // Equalizer Presets
  async getEqualizerPresets(userId?: string) {
    const query = userId ? `?user_id=${userId}` : '';
    return this.request(`/equalizer/presets${query}`);
  }

  async createEqualizerPreset(preset: any) {
    return this.request('/equalizer/presets', {
      method: 'POST',
      body: JSON.stringify(preset),
    });
  }

  async deleteEqualizerPreset(presetId: string) {
    return this.request(`/equalizer/presets/${presetId}`, {
      method: 'DELETE',
    });
  }

  // User Settings
  async getUserSettings(userId: string) {
    return this.request(`/settings/${userId}`);
  }

  async updateUserSettings(userId: string, updates: any) {
    return this.request(`/settings/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // AI Recommendations
  async getAIRecommendations(request: {
    user_id: string;
    mood?: string;
    activity?: string;
    num_tracks?: number;
  }) {
    return this.request('/ai/recommendations', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async createSmartPlaylist(request: {
    user_id: string;
    mood?: string;
    activity?: string;
    num_tracks?: number;
  }) {
    return this.request('/ai/smart-playlist', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // AI Lyrics
  async getLyrics(title: string, artist: string, genre?: string, mood?: string) {
    return this.request<{ lyrics: Array<{ time: number; text: string; is_section?: boolean }>; source: string }>('/ai/lyrics', {
      method: 'POST',
      body: JSON.stringify({ title, artist, genre, mood }),
    });
  }

  // AI Cover Generation
  async generateCover(title: string, artist: string, genre?: string, mood?: string) {
    return this.request<{ image_base64: string }>('/ai/cover', {
      method: 'POST',
      body: JSON.stringify({ title, artist, genre, mood }),
    });
  }

  // Seed default presets
  async seedPresets() {
    return this.request('/seed/presets', {
      method: 'POST',
    });
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export const api = new ApiService();
