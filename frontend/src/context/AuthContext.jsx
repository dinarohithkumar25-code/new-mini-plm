import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

const defaultUser = {
  id: 1,
  username: 'admin',
  email: 'admin@miniplm.com',
  first_name: 'Admin',
  last_name: 'User',
  role_id: 1,
  role_name: 'Admin',
  department: 'IT Administration'
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(defaultUser);
  const [token, setToken] = useState('bypassed_admin_token');
  const [loading, setLoading] = useState(false);

  const login = async () => defaultUser;
  const logout = () => {};
  const updateProfile = (updatedUser) => setUser(updatedUser);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
