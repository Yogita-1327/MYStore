import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../context';

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      login(await api(`/auth/${isRegister ? 'register' : 'login'}`, { method: 'POST', body: form }));
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <h2>{isRegister ? 'Create account' : 'Sign in'}</h2>
      {error && <p className="error">{error}</p>}
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password (8+ characters)" value={form.password} onChange={change} required minLength={8} />
      <button className="buy">{isRegister ? 'Register' : 'Login'}</button>
      <button type="button" className="link dark" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Already have an account? Sign in' : 'New here? Create account'}
      </button>
    </form>
  );
}
