import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Page } from '../components/layout/Page';
import { useAuthStore } from '../stores/authStore';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('customer@threadlab.test');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      toast.success('Signed in');
      navigate((location.state as { from?: string } | null)?.from ?? '/account');
    } catch {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <section className="mx-auto grid min-h-[calc(100vh-14rem)] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="hidden overflow-hidden rounded-lg lg:block">
          <img
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80"
            alt="Model wearing a premium t-shirt"
            className="h-[620px] w-full object-cover"
          />
        </div>
        <form onSubmit={submit} className="rounded-lg border bg-white p-6 shadow-sm dark:bg-slate-900 sm:p-8">
          <p className="label">Account</p>
          <h1 className="mt-2 text-3xl font-black">Sign in</h1>
          <div className="mt-8 grid gap-4">
            <label>
              <span className="label">Email</span>
              <input className="input mt-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              <span className="label">Password</span>
              <input className="input mt-2" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
            </label>
          </div>
          <button className="btn-accent mt-6 w-full" disabled={loading}>
            Sign in
          </button>
          <p className="mt-5 text-center text-sm text-slate-500">
            New here?{' '}
            <Link to="/register" className="font-bold text-brand">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </Page>
  );
};

