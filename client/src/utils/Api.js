// Get the correct server URL
export const getServerURL = () => {
  return `http://${window.location.hostname}:5001`;
};

// Make API calls
export const api = {
  login: (data) => 
    fetch(`${getServerURL()}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }),

  register: (data) =>
    fetch(`${getServerURL()}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }),

  getUsers: () =>
    fetch(`${getServerURL()}/api/users`),

  getAdminUsers: () =>
    fetch(`${getServerURL()}/api/admin/users`),

  getAdminStats: () =>
    fetch(`${getServerURL()}/api/admin/stats`),

  getActiveSessions: () =>
    fetch(`${getServerURL()}/api/admin/active-sessions`)
};