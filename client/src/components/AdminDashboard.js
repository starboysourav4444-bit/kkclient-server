import { api } from '../utils/api';

const fetchData = async () => {
  try {
    const [usersRes, statsRes, sessionsRes] = await Promise.all([
      api.getAdminUsers(),
      api.getAdminStats(),
      api.getActiveSessions()
    ]);

    const usersData = await usersRes.json();
    const statsData = await statsRes.json();
    const sessionsData = await sessionsRes.json();

    setUsers(usersData);
    setStats(statsData);
    setActiveSessions(sessionsData);
    setLoading(false);
  } catch (err) {
    console.error('Error fetching admin data:', err);
    setLoading(false);
  }
};