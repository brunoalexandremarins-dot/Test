const AUTH_KEY = 'gestao_auth';

export interface User {
  id: string;
  username: string;
}

export const auth = {
  login: async (username: string, password: string): Promise<User> => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Invalid credentials');
    }

    const data = await response.json();
    localStorage.setItem(AUTH_KEY, JSON.stringify(data.user));
    return data.user;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
  },

  getUser: (): User | null => {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  isAuthenticated: (): boolean => {
    return !!auth.getUser();
  },
};
