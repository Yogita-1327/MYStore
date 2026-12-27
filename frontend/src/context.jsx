import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Store = createContext(null);
export const useStore = () => useContext(Store);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [cart, setCart] = useState([]);

  const loadCart = useCallback(async () => {
    if (!localStorage.getItem('token')) return setCart([]);
    try { setCart(await api('/cart')); } catch { setCart([]); }
  }, []);

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCart([]);
  }, []);

  useEffect(() => { loadCart(); }, [user, loadCart]);
  useEffect(() => {
    window.addEventListener('session-expired', logout);
    return () => window.removeEventListener('session-expired', logout);
  }, [logout]);

  const setQuantity = async (id, quantity) => {
    await api(`/cart/${id}`, { method: 'PUT', body: { quantity } });
    await loadCart();
  };
  const removeItem = async (id) => {
    await api(`/cart/${id}`, { method: 'DELETE' });
    await loadCart();
  };

  return (
    <Store.Provider value={{ user, cart, login, logout, loadCart, setQuantity, removeItem }}>
      {children}
    </Store.Provider>
  );
}
