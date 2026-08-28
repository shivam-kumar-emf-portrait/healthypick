import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Use EXPO_PUBLIC_API_URL, fallback to production URL if not set
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://healthypick-backend.onrender.com';

export const api = axios.create({
  baseURL: API_URL,
});

let getTokenFn: (() => Promise<string | null>) | null = null;

export const setTokenGetter = (fn: () => Promise<string | null>) => {
  getTokenFn = fn;
};

api.interceptors.request.use(async (config) => {
  if (getTokenFn) {
    const token = await getTokenFn();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const uploadImage = async (endpoint: string, uri: string, name: string) => {
  const formData = new FormData();
  
  // Use a clean, plain object for the React Native file part
  const filePart = { 
    uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''), 
    name: name || 'upload.jpg', 
    type: 'image/jpeg' 
  };
  
  formData.append('file', filePart as any);
  
  try {
    // Using axios (api) bypasses potential fetch polyfill issues with FormData in newer RN versions.
    // Do NOT set Content-Type; axios sets it automatically with the correct boundary.
    const res = await api.post(endpoint, formData);
    return res.data;
  } catch (error: any) {
    let errorMsg = error.response?.data?.message || error.message || 'Upload failed';
    throw new Error(errorMsg);
  }
};
