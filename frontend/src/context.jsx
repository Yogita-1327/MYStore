
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';

import { api } from './api';

const Store = createContext(null);

export const useStore = () => useContext(Store);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  const [cart, setCart] = useState([]);
  const [notification, setNotification] = useState(null);

  const notificationTimer = useRef(null);

  // Global notification
  const notify = useCallback((title, message, type = 'success') => {
    if (notificationTimer.current) {
      clearTimeout(notificationTimer.current);
    }

    setNotification({ title, message, type });

    notificationTimer.current = setTimeout(() => {
      setNotification(null);
    }, 3500);
  }, []);

  const clearNotification = useCallback(() => {
    if (notificationTimer.current) {
      clearTimeout(notificationTimer.current);
    }

    setNotification(null);
  }, []);

  useEffect(() => {
    return () => {
      if (notificationTimer.current) {
        clearTimeout(notificationTimer.current);
      }
    };
  }, []);

  // Load cart
  const loadCart = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setCart([]);
      return;
    }

    try {
      setCart(await api('/cart'));
    } catch {
      setCart([]);
    }
  }, []);

  // Login
  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setCart([]);
    clearNotification();
  }, [clearNotification]);

  useEffect(() => {
    loadCart();
  }, [user, loadCart]);

  useEffect(() => {
    window.addEventListener('session-expired', logout);

    return () => {
      window.removeEventListener('session-expired', logout);
    };
  }, [logout]);

  // Update cart quantity
  const setQuantity = async (id, quantity) => {
    await api(`/cart/${id}`, {
      method: 'PUT',
      body: { quantity }
    });

    await loadCart();
  };

  // Remove cart item
  const removeItem = async (id) => {
    await api(`/cart/${id}`, {
      method: 'DELETE'
    });

    await loadCart();
  };

  return (
    <Store.Provider
      value={{
        user,
        cart,
        login,
        logout,
        loadCart,
        setQuantity,
        removeItem,
        notification,
        notify,
        clearNotification
      }}
    >
      {children}
    </Store.Provider>
  );
}
