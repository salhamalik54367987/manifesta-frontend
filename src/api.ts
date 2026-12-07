// File: Manifesta/src/api.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

const TOKEN_KEY = 'manifesta_token';

export async function saveToken(token: string) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken() {
  return await AsyncStorage.getItem(TOKEN_KEY);
}

export async function clearToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

// Backend ko request bhejta hai. Error aaye to message ke saath throw karta hai.
export async function apiRequest(
  path: string,
  method: Method = 'GET',
  body?: any,
  useToken: boolean = true
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  };

  if (useToken) {
    const token = await getToken();
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error('Could not reach server. Check backend and ngrok.');
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.message ? data.message : 'Something went wrong';
    throw new Error(message);
  }

  return data;
}