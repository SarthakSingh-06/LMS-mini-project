const KEYS = {
  ACCESS: 'lms_access_token',
  REFRESH: 'lms_refresh_token',
  USER: 'lms_user'
};

export const storage = {
  getAccessToken: () => localStorage.getItem(KEYS.ACCESS),
  getRefreshToken: () => localStorage.getItem(KEYS.REFRESH),
  getUser: () => {
    const raw = localStorage.getItem(KEYS.USER);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem(KEYS.ACCESS, accessToken);
    localStorage.setItem(KEYS.REFRESH, refreshToken);
  },
  setUser: (user) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  clearAuth: () => {
    localStorage.removeItem(KEYS.ACCESS);
    localStorage.removeItem(KEYS.REFRESH);
    localStorage.removeItem(KEYS.USER);
  }
};
