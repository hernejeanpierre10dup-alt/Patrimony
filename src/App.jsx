import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  Landmark,
  LayoutDashboard,
  Plus,
  Settings,
  ShieldCheck,
  Target,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { supabase } from './lib/supabase';

const seed = {
  accounts: [],
  assets: [],
  debts: [],
  goal: { age: 65, currentAge: 35, monthly: 0, rate: 5, target: 1000000 },
};

const fmt = (n) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(+n || 0);

function parseSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return {
    accounts: Array.isArray(value.accounts) ? value.accounts : [],
    assets: Array.isArray(value.assets) ? value.assets : [],
    debts: Array.isArray(value.debts) ? value.debts : [],
    goal: { ...seed.goal, ...(value.goal && typeof value.goal === 'object' ? value.goal : {}) },
  };
}

function readLocalSnapshot(storageKey) {
  try {
    return parseSnapshot(JSON.parse(localStorage.getItem(storageKey))) || seed;
  } catch {
    return seed;
  }
}

function Dashboard({ user, initialSnapshot }) {
  const storageKey = `patrimony:${user.id}`;
  const [data, setData] = useState(initialSnapshot);
  const [page, setPage] = useState('Overview');
  const [hide, setHide] = useState(false);
  const [modal, setModal] = useState('');
  const [form, setForm] = useState({});
  const [toast, setToast] = useState('');
  const [syncStatus, setSyncStatus] = useState('Synced');

  useEffect(() => {
    let active = true;

    const saveSnapshot = async () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(data));
      } catch (error) {
        console.error('Device save failed:', error);
        if (active) setSyncStatus('Device save failed');
        return;
      }

      setSyncStatus('Saving to cloud…');
      try {
        const { error } = await supabase
          .from('wealth_snapshots')
          .upsert(
            { user_id: user.id, snapshot: data, updated_at: new Date().toISOString() },
            { onConflict: 'user_id' },
          );
        if (error) throw error;
        if (active) setSyncStatus('Synced');
      } catch (error) {
        console.error('Cloud save failed:', error);
        if (active) setSyncStatus('Cloud save failed');
      }
    };

    saveSnapshot();
    return () => {
      active = false;
    };
  }, [data, storageKey, user.id]);

  const investments = data.accounts.reduce((sum, item) => sum + (+item.balance || 0), 0);
  const assets = data.assets.reduce((sum, item) => sum + (+item.value || 0), 0);
  const debt = data.debts.reduce((sum, item) => sum + (+item.balance || 0), 0);
  const netWorth = investments + assets - debt;
  const months = Math.max(0, data.goal.age - data.goal.currentAge) * 12;
  const rate = data.goal.rate / 1200;
  const future = investments * Math.pow(1 + rate, months)
    + data.goal.monthly * (rate ? (Math.pow(1 + rate, months) - 1) / rate : months);
  const money = (amount) => hide ? '••••••' : fmt(amount);

  const notify = (text) => {
    setToast(text);
    setTimeout(() => setToast(''), 2300);
  };

  const exportData = () => {
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    anchor.href = url;
    anchor.download = 'patrimony-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const add = () => {
    if (!form.name || +form.amount <= 0) return notify('Enter a name and positive amount.');
    const item = { id: Date.now(), name: form.name };
    if (modal === 'account') {
      setData((current) => ({
        ...current,
        accounts: [...current.accounts, {
          ...item,
          balance: +form.amount,
          type: form.type || 'Investment',
          provider: form.provider || 'Manual',
        }],
      }));
    }
    if (modal === 'asset') {
      setData((current) => ({ ...current, assets: [...current.assets, { ...item, value: +form.amount }] }));
    }
    if (modal === 'debt') {
      setData((current) => ({ ...current, debts: [...current.debts, { ...item, balance: +form.amount }] }));
    }
    setModal('');
    setForm({});
    notify('Saved.');
  };

  const nav = [
    ['Overview', LayoutDashboard],
    ['Portfolio', BarChart3],
    ['Assets & debts', Landmark],
    ['Retirement', Target],
    ['Settings', Settings],
  ];

  return (
    <div className="shell">
      <aside>
        <div className="brand"><Landmark /> patrimony</div>
        <small>WORKSPACE</small>
        {nav.map(([name, Icon]) => (
          <button className={page === name ? 'selected' : ''} onClick={() => setPage(name)} key={name}>
            <Icon size={18} />{name}
          </button>
        ))}
        <div className="sidefoot"><ShieldCheck /> Cloud sync · {syncStatus}</div>
      </aside>
      <main>
        <header>
          {page}
          <span>
            <ShieldCheck size={15} /> Private cloud workspace
            <span className={syncStatus.toLowerCase().includes('failed') ? 'sync-status failed' : 'sync-status'} aria-live="polite">
              Cloud sync: {syncStatus}
            </span>
            <button className="signout" onClick={() => supabase.auth.signOut()}>Sign out</button>
          </span>
        </header>
        <article>
          <div className="heading">
            <div>
              <small>YOUR WEALTH, IN VIEW</small>
              <h1>{page === 'Overview' ? 'Good afternoon.' : page}</h1>
              <p>A clearer picture of what you own and where you're headed.</p>
            </div>
            <button className="outline" onClick={exportData}><Download size={16} /> Export</button>
          </div>
          {page === 'Overview' && (
            <>
              <section className="hero">
                <small>
                  TOTAL NET WORTH
                  <button onClick={() => setHide(!hide)}>{hide ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                </small>
                <h2>{money(netWorth)}</h2>
                <p><TrendingUp size={15} /> Your financial snapshot</p>
                <div className="stats">
                  <span>Investments &amp; cash<b>{money(investments)}</b></span>
                  <span>Other assets<b>{money(assets)}</b></span>
                  <span>Liabilities<b>{money(debt)}</b></span>
                </div>
              </section>
              <h3>Your financial overview</h3>
              <div className="metrics">
                <Metric icon={Wallet} title="Investments & cash" value={money(investments)} />
                <Metric icon={Landmark} title="Other assets" value={money(assets)} />
                <Metric icon={CreditCard} title="Liabilities" value={money(debt)} />
              </div>
              <div className="panels">
                <section className="panel">
                  <Panel title="Accounts" onAdd={() => { setForm({}); setModal('account'); }} />
                  {data.accounts.map((item) => (
                    <Row key={item.id} item={item} value={item.balance} detail={item.provider} money={money} />
                  ))}
                  <button className="add" onClick={() => { setForm({}); setModal('account'); }}>
                    <Plus size={15} /> Add account
                  </button>
                </section>
                <section className="panel">
                  <Panel title="Retirement outlook" onAdd={() => setPage('Retirement')} />
                  <h2>{money(future)}</h2>
                  <p>Illustrative value at age {data.goal.age}</p>
                  <div className="track">
                    <i style={{ width: `${Math.min(100, future / Math.max(1, data.goal.target) * 100)}%` }} />
                  </div>
                  <small>Goal progress: {Math.round(future / Math.max(1, data.goal.target) * 100)}%</small>
                </section>
              </div>
            </>
          )}
          {page === 'Portfolio' && (
            <section className="panel">
              <Panel title="Investment accounts" onAdd={() => { setForm({}); setModal('account'); }} />
              {data.accounts.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  value={item.balance}
                  detail={`${item.type} · ${item.provider}`}
                  money={money}
                />
              ))}
              <button className="add" onClick={() => { setForm({}); setModal('account'); }}>
                <Plus size={15} /> Add account
              </button>
            </section>
          )}
          {page === 'Assets & debts' && (
            <div className="panels">
              {[
                ['Assets', data.assets, 'value', 'asset'],
                ['Liabilities', data.debts, 'balance', 'debt'],
              ].map(([title, items, key, type]) => (
                <section className="panel" key={title}>
                  <Panel title={title} onAdd={() => { setForm({}); setModal(type); }} />
                  {items.map((item) => <Row key={item.id} item={item} value={item[key]} money={money} />)}
                  <button className="add" onClick={() => { setForm({}); setModal(type); }}>
                    <Plus size={15} /> Add {type}
                  </button>
                </section>
              ))}
            </div>
          )}
          {page === 'Retirement' && (
            <>
              <section className="hero">
                <small>HYPOTHETICAL RETIREMENT SCENARIO</small>
                <h2>{money(future)}</h2>
                <p>Estimated portfolio value at age {data.goal.age}</p>
              </section>
              <section className="panel planner">
                {[
                  ['Current age', 'currentAge', 'years'],
                  ['Retirement age', 'age', 'years'],
                  ['Monthly contribution', 'monthly', '$'],
                  ['Assumed annual return', 'rate', '%'],
                  ['Target amount', 'target', '$'],
                ].map(([label, key, suffix]) => (
                  <label key={key}>
                    {label}
                    <span>
                      {suffix === '$' ? '$' : ''}
                      <input
                        type="number"
                        value={data.goal[key]}
                        onChange={(event) => setData((current) => ({
                          ...current,
                          goal: { ...current.goal, [key]: +event.target.value },
                        }))}
                      />
                      {suffix === 'years' ? 'years' : suffix === '%' ? '%' : ''}
                    </span>
                  </label>
                ))}
                <p>Hypothetical calculation only. Returns are assumptions, not guaranteed forecasts.</p>
              </section>
            </>
          )}
          {page === 'Settings' && (
            <section className="panel">
              <h3>Workspace settings</h3>
              <p>Your financial snapshot syncs to your private account. Export a backup whenever you like.</p>
              <button className="outline" onClick={exportData}><Download size={16} /> Download backup</button>
              <hr />
              <button className="outline" onClick={() => {
                if (confirm('Restore sample data?')) setData(seed);
              }}>
                Restore sample data
              </button>
            </section>
          )}
          <footer>© 2026 Patrimony · Your wealth. Your view. Your control.</footer>
        </article>
      </main>
      {modal && (
        <div className="shade">
          <section className="dialog">
            <button className="close" onClick={() => setModal('')}><X /></button>
            <h3>Add {modal}</h3>
            <label>
              Name
              <input value={form.name || ''} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
            {modal === 'account' && (
              <>
                <label>
                  Institution
                  <input value={form.provider || ''} onChange={(event) => setForm({ ...form, provider: event.target.value })} />
                </label>
                <label>
                  Type
                  <select value={form.type || 'Investment'} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                    <option>Investment</option><option>Retirement</option><option>Cash</option><option>Other</option>
                  </select>
                </label>
              </>
            )}
            <label>
              {modal === 'debt' ? 'Balance' : 'Current value'}
              <input
                type="number"
                min="0"
                value={form.amount || ''}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
              />
            </label>
            <div className="actions">
              <button className="outline" onClick={() => setModal('')}>Cancel</button>
              <button className="primary" onClick={add}>Save</button>
            </div>
          </section>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Metric({ icon: Icon, title, value }) {
  return <section className="metric"><Icon /><small>{title}</small><b>{value}</b></section>;
}

function Panel({ title, onAdd }) {
  return <div className="paneltitle"><h3>{title}</h3><button onClick={onAdd}><Plus size={16} /></button></div>;
}

function Row({ item, value, detail, money }) {
  return (
    <div className="row">
      <span><b>{item.name}</b><small>{detail || 'Manually tracked'}</small></span>
      <strong>{money(value)}</strong>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cloudReady, setCloudReady] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState(null);
  const loadRequest = useRef(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('signin');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const configured = !!supabase;

  const loadCloudSession = async (nextSession, isActive, requestNumber, currentRequest) => {
    if (!nextSession) {
      setSession(null);
      setCloudReady(false);
      setInitialSnapshot(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setCloudReady(false);
    setMessage('');
    const userId = nextSession.user.id;
    let row;
    let error;
    try {
      ({ data: row, error } = await supabase
        .from('wealth_snapshots')
        .select('snapshot')
        .eq('user_id', userId)
        .maybeSingle());
    } catch (loadError) {
      if (!isActive() || requestNumber() !== currentRequest) return;
      setSession(nextSession);
      setMessage(`Couldn't load your cloud data: ${loadError.message}`);
      setLoading(false);
      return;
    }

    if (!isActive() || requestNumber() !== currentRequest) return;
    if (error) {
      setSession(nextSession);
      setMessage(`Couldn't load your cloud data: ${error.message}`);
      setLoading(false);
      return;
    }

    let snapshot = readLocalSnapshot(`patrimony:${userId}`);
    if (row?.snapshot) {
      snapshot = parseSnapshot(row.snapshot);
      if (!snapshot) {
        setSession(nextSession);
        setMessage("The cloud snapshot isn't valid. Your device data was not uploaded.");
        setLoading(false);
        return;
      }
      try {
        localStorage.setItem(`patrimony:${userId}`, JSON.stringify(snapshot));
      } catch (storageError) {
        console.error('Could not cache the cloud snapshot on this device:', storageError);
      }
    }

    setInitialSnapshot(snapshot);
    setSession(nextSession);
    setCloudReady(true);
    setLoading(false);
  };

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const beginLoad = (nextSession) => {
      loadRequest.current += 1;
      const currentRequest = loadRequest.current;
      return loadCloudSession(nextSession, () => active, () => loadRequest.current, currentRequest);
    };

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setMessage(error.message);
          setLoading(false);
          return;
        }
        return beginLoad(data.session);
      })
      .catch((error) => {
        if (!active) return;
        setMessage(error.message);
        setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'INITIAL_SESSION') return;
      if (nextSession) {
        Promise.resolve().then(() => beginLoad(nextSession));
      } else {
        loadRequest.current += 1;
        setSession(null);
        setCloudReady(false);
        setInitialSnapshot(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      loadRequest.current += 1;
      subscription.unsubscribe();
    };
  }, [configured]);

  const retryCloudLoad = () => {
    if (!session) return;
    loadRequest.current += 1;
    const currentRequest = loadRequest.current;
    const isCurrentRequest = () => loadRequest.current === currentRequest;
    setLoading(true);
    setCloudReady(false);
    setMessage('');
    supabase.from('wealth_snapshots').select('snapshot').eq('user_id', session.user.id).maybeSingle()
      .then(({ data: row, error }) => {
        if (!isCurrentRequest()) return;
        if (error) {
          setMessage(`Couldn't load your cloud data: ${error.message}`);
          setLoading(false);
          return;
        }
        let snapshot = readLocalSnapshot(`patrimony:${session.user.id}`);
        if (row?.snapshot) {
          snapshot = parseSnapshot(row.snapshot);
          if (!snapshot) {
            setMessage("The cloud snapshot isn't valid. Your device data was not uploaded.");
            setLoading(false);
            return;
          }
          try {
            localStorage.setItem(`patrimony:${session.user.id}`, JSON.stringify(snapshot));
          } catch (storageError) {
            console.error('Could not cache the cloud snapshot on this device:', storageError);
          }
        }
        setInitialSnapshot(snapshot);
        setCloudReady(true);
        setLoading(false);
      })
      .catch((error) => {
        if (!isCurrentRequest()) return;
        setMessage(`Couldn't load your cloud data: ${error.message}`);
        setLoading(false);
      });
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (mode === 'signup' && !result.data.session) {
      setMessage('Check your email to confirm your account, then sign in.');
    }
  };

  if (!configured) {
    return (
      <div className="authscreen">
        <section className="authcard">
          <div className="brand authbrand"><Landmark /> patrimony</div>
          <h1>Connect your secure workspace</h1>
          <p>
            Authentication is ready in the code. Add your Supabase project URL and publishable key
            to a local <code>.env.local</code> file, then apply the database migration in
            <code>supabase/migrations</code>.
          </p>
          <p>See <code>.env.example</code> and the README for setup steps. No secrets belong in GitHub.</p>
        </section>
      </div>
    );
  }

  if (loading) {
    return <div className="authscreen"><section className="authcard">Loading your secure Patrimony workspace…</section></div>;
  }

  if (session && !cloudReady) {
    return (
      <div className="authscreen">
        <section className="authcard">
          <div className="brand authbrand"><Landmark /> patrimony</div>
          <h1>Cloud data unavailable</h1>
          <p className="authmessage">{message || 'Your cloud snapshot must load before editing to protect your saved data.'}</p>
          <button className="primary authsubmit" onClick={retryCloudLoad}>Retry cloud load</button>
          <button className="authswitch" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </section>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="authscreen">
        <form className="authcard" onSubmit={submit}>
          <div className="brand authbrand"><Landmark /> patrimony</div>
          <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
          <p>Sign in to access your private wealth dashboard.</p>
          <label>
            Email address
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              minLength="8"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {message && <p className="authmessage">{message}</p>}
          <button className="primary authsubmit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
          <button
            type="button"
            className="authswitch"
            onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); }}
          >
            {mode === 'signup' ? 'Already have an account? Sign in' : 'New to Patrimony? Create an account'}
          </button>
          <small>Use a unique password. Email confirmation may be required by your Supabase project.</small>
        </form>
      </div>
    );
  }

  return <Dashboard key={session.user.id} user={session.user} initialSnapshot={initialSnapshot} />;
}

export default App;
