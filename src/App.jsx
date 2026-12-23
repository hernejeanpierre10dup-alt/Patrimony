import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Camera,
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
import SnapshotsPanel from './SnapshotsPanel.jsx';

const seed = {
  accounts: [
    { id: 1, name: 'Brokerage', type: 'Investment', provider: 'Fidelity', balance: 68420 },
    { id: 2, name: 'Roth IRA', type: 'Retirement', provider: 'Schwab', balance: 48250 },
    { id: 3, name: '401(k)', type: 'Retirement', provider: 'Employer plan', balance: 112800 },
    { id: 4, name: 'Savings', type: 'Cash', provider: 'Marcus', balance: 18500 },
  ],
  assets: [
    { id: 5, name: 'Primary residence', value: 385000 },
    { id: 6, name: 'Vehicle', value: 22000 },
  ],
  debts: [
    { id: 7, name: 'Mortgage', balance: 248000 },
    { id: 8, name: 'Auto loan', balance: 9400 },
  ],
  reserveTarget: 0,
  goal: { age: 65, currentAge: 35, monthly: 750, rate: 6, target: 1500000 },
};

const fmt = (value) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(+value || 0);

function projectBalance(principal, monthlyContribution, annualRate, years) {
  const months = years * 12;
  const monthlyRate = annualRate / 1200;
  const growth = Math.pow(1 + monthlyRate, months);
  return principal * growth
    + monthlyContribution * (monthlyRate ? (growth - 1) / monthlyRate : months);
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('patrimony')) || {};
      return {
        ...seed,
        ...saved,
        accounts: Array.isArray(saved.accounts) ? saved.accounts : seed.accounts,
        assets: Array.isArray(saved.assets) ? saved.assets : seed.assets,
        debts: Array.isArray(saved.debts) ? saved.debts : seed.debts,
        reserveTarget: Number.isFinite(saved.reserveTarget) ? saved.reserveTarget : seed.reserveTarget,
        goal: { ...seed.goal, ...saved.goal },
      };
    } catch {
      return seed;
    }
  });
  const [page, setPage] = useState('Plan');
  const [hide, setHide] = useState(false);
  const [modal, setModal] = useState('');
  const [form, setForm] = useState({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('patrimony', JSON.stringify(data));
  }, [data]);

  const accountAssets = data.accounts.reduce((sum, account) => sum + (+account.balance || 0), 0);
  const investments = data.accounts
    .filter((account) => account.type !== 'Cash')
    .reduce((sum, account) => sum + (+account.balance || 0), 0);
  const cash = data.accounts
    .filter((account) => account.type === 'Cash')
    .reduce((sum, account) => sum + (+account.balance || 0), 0);
  const otherAssets = data.assets.reduce((sum, asset) => sum + (+asset.value || 0), 0);
  const liabilities = data.debts.reduce((sum, debt) => sum + (+debt.balance || 0), 0);
  const totalAssets = accountAssets + otherAssets;
  const netWorth = totalAssets - liabilities;
  const months = Math.max(0, data.goal.age - data.goal.currentAge) * 12;
  const monthlyRate = data.goal.rate / 1200;
  const futureValue = accountAssets * Math.pow(1 + monthlyRate, months)
    + data.goal.monthly * (monthlyRate
      ? (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate
      : months);
  const projections = [4, 6, 8].map((rate) => ({
    rate,
    value: projectBalance(investments, data.goal.monthly, rate, 20),
  }));
  const reserveProgress = data.reserveTarget > 0
    ? Math.min(100, cash / data.reserveTarget * 100)
    : 0;
  const money = (value) => hide ? '••••••' : fmt(value);

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(''), 2300);
  }

  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'patrimony-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function addItem() {
    if (!form.name || +form.amount <= 0) {
      notify('Enter a name and positive amount.');
      return;
    }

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
      setData((current) => ({
        ...current,
        assets: [...current.assets, { ...item, value: +form.amount }],
      }));
    }
    if (modal === 'debt') {
      setData((current) => ({
        ...current,
        debts: [...current.debts, { ...item, balance: +form.amount }],
      }));
    }
    setModal('');
    setForm({});
    notify('Saved.');
  }

  const nav = [
    ['Plan', LayoutDashboard],
    ['Portfolio', BarChart3],
    ['Assets & debts', Landmark],
    ['Retirement', Target],
    ['Snapshots', Camera],
    ['Settings', Settings],
  ];

  return (
    <div className="shell">
      <aside>
        <div className="brand"><Landmark /> patrimony</div>
        <small>WORKSPACE</small>
        {nav.map(([name, Icon]) => (
          <button
            className={page === name ? 'selected' : ''}
            onClick={() => setPage(name)}
            key={name}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
        <div className="sidefoot"><ShieldCheck /> Dashboard data stays in this browser</div>
      </aside>

      <main>
        <header>
          {page}
          <span><ShieldCheck size={15} /> Private workspace</span>
        </header>
        <article>
          <div className="heading">
            <div>
              <small>YOUR WEALTH, IN VIEW</small>
              <h1>{page === 'Plan' ? 'Your path to financial momentum.' : page}</h1>
              <p>Move through each stage at your own pace, using your current balances as a guide.</p>
            </div>
            <button className="outline" onClick={exportData}>
              <Download size={16} /> Export
            </button>
          </div>

          {page === 'Plan' && (
            <>
              <section className="hero">
                <small>
                  TOTAL NET WORTH
                  <button onClick={() => setHide(!hide)}>
                    {hide ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </small>
                <h2>{money(netWorth)}</h2>
                <p><TrendingUp size={15} /> Your financial snapshot</p>
                <div className="stats">
                  <span>Investments &amp; cash<b>{money(accountAssets)}</b></span>
                  <span>Other assets<b>{money(otherAssets)}</b></span>
                  <span>Liabilities<b>{money(liabilities)}</b></span>
                </div>
              </section>

              <h3>The plan in five moves</h3>
              <p className="plan-intro">
                A step-by-step view of your balances, reserve, investing assumptions, and progress.
              </p>
              <div className="plan-steps">
                <PlanStep
                  number="01"
                  title="Clear the debt"
                  description="Review recorded liabilities. Payoff timing is not estimated because rates and minimum payments are not tracked yet."
                >
                  <div className="plan-highlight">
                    <small>Current liabilities</small>
                    <strong>{money(liabilities)}</strong>
                  </div>
                  <div className="plan-list">
                    {data.debts.length ? data.debts.map((debt) => (
                      <div className="plan-list-row" key={debt.id}>
                        <span>{debt.name}</span>
                        <b>{money(debt.balance)}</b>
                      </div>
                    )) : <p>No liabilities recorded.</p>}
                  </div>
                  <button className="outline" onClick={() => setPage('Assets & debts')}>
                    Review liabilities
                  </button>
                  <p className="plan-caveat">
                    Before making extra federal student-loan payments, check your repayment and
                    forgiveness options with the{' '}
                    <a href="https://studentaid.gov/loan-simulator/" target="_blank" rel="noreferrer">
                      Federal Student Aid Loan Simulator
                    </a>
                    . Eligibility depends on your loans and circumstances.
                  </p>
                </PlanStep>

                <PlanStep
                  number="02"
                  title="Build the reserve"
                  description="Compare tracked cash with a reserve target you choose."
                >
                  <div className="plan-highlight">
                    <small>Cash currently tracked</small>
                    <strong>{money(cash)}</strong>
                  </div>
                  <label className="reserve-target">
                    Your reserve target
                    <span>
                      $
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={data.reserveTarget || ''}
                        placeholder="Set a target"
                        onChange={(event) => setData((current) => ({
                          ...current,
                          reserveTarget: Math.max(0, +event.target.value || 0),
                        }))}
                      />
                    </span>
                  </label>
                  {data.reserveTarget > 0 && (
                    <>
                      <div className="track"><i style={{ width: `${reserveProgress}%` }} /></div>
                      <small>{Math.round(reserveProgress)}% of your chosen target</small>
                    </>
                  )}
                  <p className="plan-caveat">Set a target that fits your own situation; this app does not prescribe one.</p>
                </PlanStep>

                <PlanStep
                  number="03"
                  title="Start investing"
                  description="See your current invested balances and the monthly contribution used in your scenario."
                >
                  <div className="plan-highlight">
                    <small>Investments tracked</small>
                    <strong>{money(investments)}</strong>
                  </div>
                  <div className="plan-list-row">
                    <span>Monthly contribution assumption</span>
                    <b>{money(data.goal.monthly)}</b>
                  </div>
                  <button className="outline" onClick={() => setPage('Portfolio')}>
                    Review investments
                  </button>
                  <p className="plan-caveat">
                    The projection assumes contributions start now. Enter what you actually invest
                    today, not money you expect to free up after paying off debt. If your employer
                    offers a retirement match, consider how it fits your plan.
                  </p>
                </PlanStep>

                <PlanStep
                  number="04"
                  title="Explore a 20-year projection"
                  description={`Illustrative scenarios using ${money(data.goal.monthly)} in monthly contributions, starting from your current investments.`}
                >
                  <div className="projection-grid">
                    {projections.map(({ rate, value }) => (
                      <div className="projection-card" key={rate}>
                        <small>{rate}% assumed annual return</small>
                        <strong>{money(value)}</strong>
                      </div>
                    ))}
                  </div>
                  <p className="plan-caveat">
                    Hypothetical comparison only; it uses current invested balances and assumes
                    contributions start immediately. It does not model debt-payoff or reserve
                    timing. Taxes, fees, inflation, and withdrawals are excluded.
                  </p>
                  <button className="outline" onClick={() => setPage('Retirement')}>
                    Adjust retirement assumptions
                  </button>
                </PlanStep>

                <PlanStep
                  number="05"
                  title="Track actual progress"
                  description="Save periodic snapshots of your current totals and review your history."
                >
                  <div className="plan-highlight">
                    <small>Current net worth</small>
                    <strong>{money(netWorth)}</strong>
                  </div>
                  <button className="outline" onClick={() => setPage('Snapshots')}>
                    Open snapshots
                  </button>
                </PlanStep>
              </div>

              <h3>Your financial overview</h3>
              <div className="metrics">
                <Metric icon={Wallet} title="Investments & cash" value={money(accountAssets)} />
                <Metric icon={Landmark} title="Other assets" value={money(otherAssets)} />
                <Metric icon={CreditCard} title="Liabilities" value={money(liabilities)} />
              </div>

              <div className="panels">
                <section className="panel">
                  <Panel
                    title="Accounts"
                    onAdd={() => {
                      setForm({});
                      setModal('account');
                    }}
                  />
                  {data.accounts.map((item) => (
                    <Row key={item.id} item={item} value={item.balance} detail={item.provider} money={money} />
                  ))}
                  <button
                    className="add"
                    onClick={() => {
                      setForm({});
                      setModal('account');
                    }}
                  >
                    <Plus size={15} /> Add account
                  </button>
                </section>
                <section className="panel">
                  <Panel title="Retirement outlook" onAdd={() => setPage('Retirement')} />
                  <h2>{money(futureValue)}</h2>
                  <p>Illustrative value at age {data.goal.age}</p>
                  <div className="track">
                    <i style={{ width: `${Math.min(100, futureValue / Math.max(1, data.goal.target) * 100)}%` }} />
                  </div>
                  <small>Goal progress: {Math.round(futureValue / Math.max(1, data.goal.target) * 100)}%</small>
                </section>
              </div>
            </>
          )}

          {page === 'Portfolio' && (
            <section className="panel">
              <Panel
                title="Investment accounts"
                onAdd={() => {
                  setForm({});
                  setModal('account');
                }}
              />
              {data.accounts.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  value={item.balance}
                  detail={`${item.type} · ${item.provider}`}
                  money={money}
                />
              ))}
              <button
                className="add"
                onClick={() => {
                  setForm({});
                  setModal('account');
                }}
              >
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
                  <Panel
                    title={title}
                    onAdd={() => {
                      setForm({});
                      setModal(type);
                    }}
                  />
                  {items.map((item) => (
                    <Row key={item.id} item={item} value={item[key]} money={money} />
                  ))}
                  <button
                    className="add"
                    onClick={() => {
                      setForm({});
                      setModal(type);
                    }}
                  >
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
                <h2>{money(futureValue)}</h2>
                <p>Estimated portfolio value at age {data.goal.age}</p>
              </section>
              <section className="panel planner">
                {[
                  ['Current age', 'currentAge', 'years'],
                  ['Retirement age', 'age', 'years'],
                  ['Monthly contribution starting today', 'monthly', '$'],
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
                <p>
                  Enter the amount you currently invest each month. This projection starts
                  contributions immediately, so don’t enter a future debt-payoff amount here until
                  you are actually investing it. Returns are assumptions, not guarantees. Check
                  whether an employer match is available.
                </p>
              </section>
            </>
          )}

          {page === 'Snapshots' && (
            <SnapshotsPanel
              totals={{ netWorth, totalAssets, totalLiabilities: liabilities }}
            />
          )}

          {page === 'Settings' && (
            <section className="panel">
              <h3>Workspace settings</h3>
              <p>Dashboard values stay in this browser. Saved snapshots are stored in Supabase for your account.</p>
              <button className="outline" onClick={exportData}>
                <Download size={16} /> Download backup
              </button>
              <hr />
              <div className="integration">
                <div>
                  <h3>PowerShell for Windows</h3>
                  <p>Use the included automation script to install dependencies, build, or start Patrimony.</p>
                </div>
                <a
                  className="outline"
                  href="https://apps.microsoft.com/detail/9MZ1SNWT0N5D?hl=en-us&amp;gl=US&amp;ocid=pdpshare"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get PowerShell
                </a>
              </div>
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
                    <option>Investment</option>
                    <option>Retirement</option>
                    <option>Cash</option>
                    <option>Other</option>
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
              <button className="primary" onClick={addItem}>Save</button>
            </div>
          </section>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Metric({ icon: Icon, title, value }) {
  return (
    <section className="metric">
      <Icon />
      <small>{title}</small>
      <b>{value}</b>
    </section>
  );
}

function Panel({ title, onAdd }) {
  return (
    <div className="paneltitle">
      <h3>{title}</h3>
      <button onClick={onAdd}><Plus size={16} /></button>
    </div>
  );
}

function Row({ item, value, detail, money }) {
  return (
    <div className="row">
      <span>
        <b>{item.name}</b>
        <small>{detail || 'Manually tracked'}</small>
      </span>
      <strong>{money(value)}</strong>
    </div>
  );
}

function PlanStep({ number, title, description, children }) {
  return (
    <section className="plan-step">
      <div className="plan-step-badge">
        <small>STEP</small>
        <strong>{number}</strong>
      </div>
      <div className="plan-step-content">
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="plan-step-details">{children}</div>
      </div>
    </section>
  );
}
