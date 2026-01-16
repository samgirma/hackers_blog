import { User } from '../types';

const USERS_KEY = 'ctf_users_v1';
const SESSION_KEY = 'ctf_session_v1';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  login: async (username: string): Promise<User> => {
    await delay(500);
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    // For this simulation, we are just checking if user exists. 
    // In a real app, you'd check passwords.
    const user = users.find(u => u.username === username);
    
    if (!user) {
      throw new Error('ACCESS_DENIED: User not found');
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  register: async (username: string): Promise<User> => {
    await delay(600);
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];

    if (users.find(u => u.username === username)) {
      throw new Error('IDENTITY_CONFLICT: Username taken');
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      avatar: `https://ui-avatars.com/api/?name=${username}&background=22c55e&color=000&bold=true`,
      joinDate: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
    return newUser;
  },

  logout: async () => {
    await delay(200);
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }
};