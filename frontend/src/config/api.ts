const envBase = import.meta.env.VITE_API_BASE_URL?.trim();

// Use configured API URL when provided; otherwise use local backend on port 5000.
export const API_BASE_URL = (
  envBase && envBase.length > 0
    ? envBase
    : `${window.location.protocol}//${window.location.hostname}:5000`
).replace(/\/$/, '');
