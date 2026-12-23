import React, { useEffect, useState } from 'react';
import { Github, LogOut, ShieldCheck, X } from 'lucide-react';
import { supabase } from './lib/supabase.js';

export default function AuthPanel() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(provider) {
    if (!supabase) {
      setMessage('Add the Supabase URL and anon key to .env.local, then restart the dev server.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin },
      });
      if (error) setMessage(error.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to start sign-in.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;

    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setMessage(error.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign out.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-widget">
      <button
        className="auth-trigger"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <ShieldCheck size={16} />
        {user ? 'Account' : 'Sign in'}
      </button>
      {open && (
        <section className="auth-card" aria-label="Account sign in">
          <button
            className="auth-close"
            type="button"
            aria-label="Close sign in panel"
            onClick={() => setOpen(false)}
          >
            <X size={17} />
          </button>
          <h2>{user ? 'You’re signed in' : 'Sign in to Patrimony'}</h2>
          {user ? (
            <>
              <p className="auth-user">{user.email || 'Signed-in account'}</p>
              <button
                className="auth-provider"
                type="button"
                onClick={signOut}
                disabled={busy}
              >
                <LogOut size={17} />
                {busy ? 'Signing out…' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              <p>Continue with a provider. Your dashboard remains available without signing in.</p>
              <button
                className="auth-provider"
                type="button"
                onClick={() => signIn('google')}
                disabled={busy}
              >
                <span className="google-mark" aria-hidden="true">G</span>
                {busy ? 'Connecting…' : 'Continue with Google'}
              </button>
              <button
                className="auth-provider"
                type="button"
                onClick={() => signIn('github')}
                disabled={busy}
              >
                <Github size={17} />
                {busy ? 'Connecting…' : 'Continue with GitHub'}
              </button>
            </>
          )}
          {message && <p className="auth-message" role="alert">{message}</p>}
        </section>
      )}
    </div>
  );
}
