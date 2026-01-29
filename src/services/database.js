import localforage from 'localforage';

// Configuration des stores
const usersStore = localforage.createInstance({
  name: 'ScanFlowDB',
  storeName: 'users'
});

const scansStore = localforage.createInstance({
  name: 'ScanFlowDB',
  storeName: 'scans'
});

// Simple hash pour le password (utiliser bcrypt en production)
export const hashPassword = (password) => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
};

// Users
export const addUser = async (user) => {
  await usersStore.setItem(user.email, user);
  return user;
};

export const getUser = async (email) => {
  return await usersStore.getItem(email);
};

// Scans
export const addScan = async (scan) => {
  const scans = await getAllScans();
  const newScan = { ...scan, id: Date.now() };
  scans.push(newScan);
  await scansStore.setItem('allScans', scans);
  return newScan;
};

export const getAllScans = async () => {
  const scans = await scansStore.getItem('allScans');
  return scans || [];
};

export const getUserScans = async (userEmail) => {
  const scans = await getAllScans();
  return scans.filter(scan => scan.userEmail === userEmail);
};

export const clearUserScans = async (userEmail) => {
  const scans = await getAllScans();
  const filteredScans = scans.filter(scan => scan.userEmail !== userEmail);
  await scansStore.setItem('allScans', filteredScans);
};
