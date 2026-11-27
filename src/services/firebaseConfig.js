import { getApp, getApps, initializeApp } from 'firebase/app';

import {
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import { getFirestore } from 'firebase/firestore';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCF-jrAPFUOwmr5sWflcMtHOAaDFBPfIUQ',
  authDomain: 'studenthub-c9b28.firebaseapp.com',
  projectId: 'studenthub-c9b28',
  storageBucket: 'studenthub-c9b28.firebasestorage.app',
  messagingSenderId: '123439490110',
  appId: '1:123439490110:web:4fc39a8b82988d4b5e9d6f',
};

// Prevent Firebase from being initialized more than once
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);