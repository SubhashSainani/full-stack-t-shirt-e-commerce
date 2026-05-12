import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Page } from '../components/layout/Page';
import { useAuthStore } from '../stores/authStore';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created');
      navigate('/shop');
    } catch {
      toast.error('Could not create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <section className="mx-auto grid min-h-[calc(100vh-14rem)] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <form onSubmit={submit} className="rounded-lg border bg-white p-6 shadow-sm dark:bg-slate-900 sm:p-8">
          <p className="label">Account</p>
          <h1 className="mt-2 text-3xl font-black">Create account</h1>
          <div className="mt-8 grid gap-4">
            <label>
              <span className="label">Name</span>
              <input className="input mt-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength={2} required />
            </label>
            <label>
              <span className="label">Email</span>
              <input className="input mt-2" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            </label>
            <label>
              <span className="label">Password</span>
              <input className="input mt-2" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={8} required />
            </label>
          </div>
          <button className="btn-accent mt-6 w-full" disabled={loading}>
            Create account
          </button>
          <p className="mt-5 text-center text-sm text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-brand">
              Sign in
            </Link>
          </p>
        </form>
        <div className="hidden overflow-hidden rounded-lg lg:block">
          <img
            src="https://images.unsplash.com/photo-1506629905607-d9f297d3f5f4?auto=format&fit=crop&w=1200&q=80"
            alt="Folded premium t-shirts"
            className="h-[620px] w-full object-cover"
          />
        </div>
      </section>
    </Page>
  );
};

