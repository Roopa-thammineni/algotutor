
import { User } from "../types";

// Simulated "database" in localStorage for the browser environment
const USERS_KEY = 'algotutor_db_users';

const getStoredUsers = (): Record<string, any> => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : {};
};

export const signup = async (username: string, email: string, password: string): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const users = getStoredUsers();
  if (users[email]) {
    throw new Error('User already exists with this email.');
  }

  users[email] = { username, email, password };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  return { username, email };
};

export const login = async (email: string, password: string): Promise<User> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const users = getStoredUsers();
  const user = users[email];

  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.');
  }

  return { username: user.username, email: user.email };
};
