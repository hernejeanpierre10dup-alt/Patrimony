import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownLeft, ArrowUpRight, BarChart3, Bell, BriefcaseBusiness,
  CalendarDays, ChevronDown, CircleHelp, CreditCard, Download, Ellipsis,
  Eye, EyeOff, Landmark, LayoutDashboard, Plus, Search, Settings, ShieldCheck,
  Sparkles, Target, TrendingUp, Wallet, X
} from 'lucide-react';

const starter = {
  accounts: [
    { id: 1, name: 'Brokerage account', kind: 'Investment', institution: 'Fidelity', balance: 68420, color: '#9bba9f' },
    { id: 2, name: 'Roth IRA', kind: 'Retirement', institution: 'Schwab', balance: 48250, color: '#d8b878' },
    { id: 3, name: '401(k)', kind: 'Retirement', institution: 'Employer plan', balance: 112800, color: '#8ca9c8' },
    { id: 4, name: 'High-yield savings', kind: 'Cash', institution: 'Marcus', balance: 18500, color: '#b7a0d1' }
  ],
  assets: [
    { id: 1, name: 'Primary residence', category: 'Real estate', value: 385000 },
    { id: 2, name: 'Vehicle', category: 'Personal property', value: 22000 }
  ],
  debts: [
    { id: 1, name: 'Mortgage', balance: 248000 },
    { id: 2, name: 'Auto loan', balance: 9400 }
  ],
  holdings: [
    { id: 1, ticker: 'VTI', name: 'Vanguard Total Stock Market ETF', shares: 82, price: 286.4, change: 1.24 },
    { id: 2, ticker: 'VOO', name: 'Vanguard S&P 500 ETF', shares: 54, price: 548.2, change: 0.82 },
    { id: 3, ticker: 'VXUS', name: 'Vanguard Total International Stock ETF', shares: 110, price: 62.15, change: -0.31 },
    { id: 4, ticker: 'BND', name: 'Vanguard Total Bond Market ETF', shares: 145, price: 72.8, change: 0.18 }
  ],
  goal: { age: 65, currentAge: 35, monthlyContribution: 750, annualReturn: 6, target: 1500000 }
};

const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(n) || 0);
const money2 = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);
const pct = n => `${Number(n) >= 0 ? '+' : ''}${Number(n).toFixed(2)}%`;

function readData() {
  try { const saved = localStorage.getItem('patrimony-data'); return saved ? JSON.parse(saved) : starter; }
  catch { return starter; }
}

function App() {
  const [data, setData] = useState(readData);
  const [page, setPage] = useState('Overview');
  const [hide, setHide] = useState(false);
  const [modal, setModal] = useState('');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({});
  useEffect(() => { localStorage.setItem('patrimony-data', JSON.stringify(data)); }, [data]);

  const investments = data.accounts.reduce((s, a) => s + Number(a.balance), 0);
  const assets = data.assets.reduce((s, a) => s + Number(a.value), 0);
  const debts = data.debts.reduce((s, a) => s + Number(a.balance), 0);
  const netWorth = investments + assets - debts;
  const holdingsValue = data.holdings.reduce((s, h) => s + h.shares * h.price, 0);
  const filtered = data.holdings.filter(h => `${h.ticker} ${h.name}`.toLowerCase().includes(query.toLowerCase()));
  const futureValue = useMemo(() => {
    const years = Math.max(0, data.goal.age - data.goal.currentAge);
    const r = Number(data.goal.annualReturn) / 1200;
    const months = years * 12;
    if (!months) return investments;
    const growth = Math.pow(1 + r, months);
    return investments * growth + Number(data.goal.monthlyContribution) * ((growth - 1) / (r || 1));
  }, [data.goal, investments]);

  const notify = message => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const updateGoal = (key, value) => setData(d => ({ ...d, goal: { ...d.goal, [key]: value } }));
  const addRecord = () => {
    const amount = Number(form.amount);
    if (!form.name || !Number.isFinite(amount) || amount <= 0) return notify('Enter a name and a valid amount.');
    if (modal === 'account') setData(d => ({ ...d, accounts: [...d.accounts, { id: Date.now(), name: form.name, kind: form.kind || 'Other', institution: form.institution || '—', balance: amount, color: '#9bba9f' }] }));
    if (modal === 'asset') setData(d => ({ ...d, assets: [...d.assets, { id: Date.now(), name: form.name, category: form.category || 'Other', value: amount }] }));
    if (modal === 'debt') setData(d => ({ ...d, debts: [...d.debts, { id: Date.now(), name: form.name, balance: amount }] }));
    setModal(''); setForm({}); notify('Your information has been saved.');
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'patrimony-backup.json'; a.click(); URL.revokeObjectURL(url);
  };
  const nav = [
    { name: 'Overview', icon: LayoutDashboard }, { name: 'Portfolio', icon: BarChart3 },
    { name: 'Assets & debts', icon: Landmark }, { name: 'Retirement', icon: Target }
  ];
  const masked = value => hide ? '••••••' : money(value);

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); setPage('Overview'); }}>
        <span className="brand-mark"><Landmark size={21}/></span><span>patrimony<small>YOUR WEALTH, IN VIEW</small></span>
      </a>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.name} className={page === item.name ? 'nav-item active' : 'nav-item'} onClick={() => setPage(item.name)}><item.icon size={18}/>{item.name}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon"><ShieldCheck size={18}/></span><b>Your data stays yours.</b><p>Stored locally in this browser. No bank connection required.</p></div>
        <button className="nav-item" onClick={() => setPage('Settings')}><Settings size={18}/>Settings</button>
        <div className="profile"><div className="avatar">P</div><span><b>Personal workspace</b><small>Private account</small></span><Ellipsis size={18}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark"><Landmark size={18}/></span>patrimony</div><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><span className="secure"><ShieldCheck size={14}/> Private workspace</span><button className="icon-button" aria-label="Notifications" onClick={() => notify('You are all caught up.')}><Bell size={18}/></button><div className="avatar small-avatar">P</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">{page === 'Overview' ? 'MONDAY, DECEMBER 18, 2026' : 'YOUR FINANCIAL PICTURE'}</div><h1>{page === 'Overview' ? 'Good afternoon.' : page}</h1><p>{page === 'Overview' ? 'A clearer view of what you’re building.' : page === 'Portfolio' ? 'Track your investment accounts and holdings.' : page === 'Retirement' ? 'Explore a path toward your retirement goals.' : page === 'Settings' ? 'Manage your workspace and your data.' : 'See what you own and what you owe.'}</p></div><button className="button secondary export-btn" onClick={exportData}><Download size={16}/> Export data</button></div>

        {page === 'Overview' && <>
          <section className="networth-card"><div className="networth-top"><div><div className="card-label">TOTAL NET WORTH <button className="inline-icon" onClick={() => setHide(!hide)} aria-label="Toggle balances">{hide ? <EyeOff size={15}/> : <Eye size={15}/>}</button></div><div className="networth-value">{masked(netWorth)}</div><div className="networth-note"><span className="positive"><TrendingUp size={14}/> Your financial snapshot</span><span>Updated just now</span></div></div><div className="networth-art"><div className="art-ring ring-one"/><div className="art-ring ring-two"/><Landmark size={35}/></div></div><div className="networth-bottom"><div><span>Investments & cash</span><b>{masked(investments)}</b></div><div><span>Other assets</span><b>{masked(assets)}</b></div><div><span>Total liabilities</span><b className="liability">{masked(debts)}</b></div></div></section>
          <div className="section-title"><div><h2>Your financial overview</h2><p>Across the accounts and assets you’ve added.</p></div><span className="subtle-tag">ALL ACCOUNTS</span></div>
          <div className="metric-grid">
            <Metric icon={Wallet} label="Investments & cash" value={masked(investments)} note="Across all accounts" tone="green"/>
            <Metric icon={Landmark} label="Other assets" value={masked(assets)} note="Property & valuables" tone="gold"/>
            <Metric icon={CreditCard} label="Liabilities" value={masked(debts)} note="Loans & balances" tone="blue"/>
          </div>
          <div className="lower-grid"><section className="panel"><div className="panel-heading"><div><h2>Accounts</h2><p>Your connected and manually added accounts</p></div><button className="text-button" onClick={() => setPage('Portfolio')}>View all <ArrowUpRight size={15}/></button></div><div className="account-list">{data.accounts.slice(0,4).map(a => <div className="account-row" key={a.id}><div className="account-symbol" style={{ '--symbol': a.color }}><Landmark size={17}/></div><div className="account-info"><b>{a.name}</b><span>{a.institution} · {a.kind}</span></div><strong>{masked(a.balance)}</strong></div>)}</div><button className="add-row" onClick={() => { setForm({}); setModal('account'); }}><Plus size={16}/> Add an account</button></section>
          <section className="panel retirement-preview"><div className="panel-heading"><div><h2>Retirement outlook</h2><p>A projection based on your assumptions</p></div><span className="round-icon"><Target size={18}/></span></div><div className="projection-value">{masked(futureValue)}</div><div className="projection-caption">Estimated value at age {data.goal.age}</div><div className="progress-track"><div className="progress-fill" style={{width: `${Math.min(100, futureValue / Math.max(1,data.goal.target) * 100)}%`}}/></div><div className="progress-label"><span>Goal: {masked(data.goal.target)}</span><b>{Math.min(100, Math.round(futureValue / Math.max(1,data.goal.target)*100))}%</b></div><button className="text-button" onClick={() => setPage('Retirement')}>Explore your plan <ArrowUpRight size={15}/></button></section></div>
        </>}

        {page === 'Portfolio' && <><div className="metric-grid"><Metric icon={BriefcaseBusiness} label="Account balances" value={masked(investments)} note="Investment and cash accounts" tone="green"/><Metric icon={Activity} label="Tracked holdings" value={masked(holdingsValue)} note="Illustrative market values" tone="gold"/><Metric icon={Landmark} label="Accounts" value={data.accounts.length} note="Manually tracked" tone="blue"/></div><section className="panel table-panel"><div className="panel-heading"><div><h2>Investment accounts</h2><p>Balances you have entered manually</p></div><button className="button primary" onClick={() => {setForm({});setModal('account')}}><Plus size={16}/> Add account</button></div><div className="table-wrap"><table><thead><tr><th>ACCOUNT</th><th>INSTITUTION</th><th>TYPE</th><th className="right">BALANCE</th></tr></thead><tbody>{data.accounts.map(a => <tr key={a.id}><td><b>{a.name}</b></td><td>{a.institution}</td><td><span className="type-pill">{a.kind}</span></td><td className="right amount">{masked(a.balance)}</td></tr>)}</tbody></table></div></section><section className="panel table-panel"><div className="panel-heading"><div><h2>Watchlist & sample holdings</h2><p>Illustrative prices for layout demonstration — not live quotes.</p></div><div className="searchbox"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search holdings"/></div></div><div className="table-wrap"><table><thead><tr><th>SYMBOL</th><th>NAME</th><th className="right">SHARES</th><th className="right">PRICE</th><th className="right">DAY CHANGE</th></tr></thead><tbody>{filtered.map(h=><tr key={h.id}><td><b className="ticker">{h.ticker}</b></td><td>{h.name}</td><td className="right">{h.shares}</td><td className="right amount">{money2(h.price)}</td><td className={`right ${h.change>=0?'positive':'negative'}`}>{pct(h.change)}</td></tr>)}</tbody></table></div></section></>}

        {page === 'Assets & debts' && <><div className="metric-grid"><Metric icon={Landmark} label="Assets outside accounts" value={masked(assets)} note="Property and other assets" tone="gold"/><Metric icon={CreditCard} label="Outstanding debts" value={masked(debts)} note="Balances you have entered" tone="blue"/><Metric icon={Wallet} label="Net worth" value={masked(netWorth)} note="Assets less liabilities" tone="green"/></div><div className="two-panels"><section className="panel"><div className="panel-heading"><div><h2>Assets</h2><p>What you own</p></div><button className="icon-add" onClick={()=>{setForm({});setModal('asset')}}><Plus size={17}/></button></div>{data.assets.map(a=><div className="simple-row" key={a.id}><span><b>{a.name}</b><small>{a.category}</small></span><strong>{masked(a.value)}</strong></div>)}{!data.assets.length&&<p className="empty">No assets added yet.</p>}<button className="add-row" onClick={()=>{setForm({});setModal('asset')}}><Plus size={16}/> Add asset</button></section><section className="panel"><div className="panel-heading"><div><h2>Liabilities</h2><p>What you owe</p></div><button className="icon-add" onClick={()=>{setForm({});setModal('debt')}}><Plus size={17}/></button></div>{data.debts.map(a=><div className="simple-row" key={a.id}><span><b>{a.name}</b><small>Outstanding balance</small></span><strong>{masked(a.balance)}</strong></div>)}{!data.debts.length&&<p className="empty">No debts added yet.</p>}<button className="add-row" onClick={()=>{setForm({});setModal('debt')}}><Plus size={16}/> Add liability</button></section></div></>}

        {page === 'Retirement' && <><section className="retirement-hero"><div><div className="eyebrow light">YOUR LONG-TERM PICTURE</div><h2>Make room for the future.</h2><p>Adjust a few assumptions to explore how your savings could grow over time.</p></div><div className="hero-icon"><Sparkles size={32}/></div></section><div className="retirement-layout"><section className="panel assumptions"><div className="panel-heading"><div><h2>Your assumptions</h2><p>Change these inputs to model a scenario.</p></div></div><NumberField label="Current age" value={data.goal.currentAge} onChange={v=>updateGoal('currentAge',v)} suffix="years"/><NumberField label="Retirement age" value={data.goal.age} onChange={v=>updateGoal('age',v)} suffix="years"/><NumberField label="Monthly contribution" value={data.goal.monthlyContribution} onChange={v=>updateGoal('monthlyContribution',v)} prefix="$"/><NumberField label="Assumed annual return" value={data.goal.annualReturn} onChange={v=>updateGoal('annualReturn',v)} suffix="%"/><NumberField label="Target amount" value={data.goal.target} onChange={v=>updateGoal('target',v)} prefix="$"/><p className="fine-print">These are user-entered planning assumptions, not forecasts or investment recommendations. Returns are hypothetical and not guaranteed.</p></section><section className="panel projection-panel"><div className="panel-heading"><div><h2>Projected portfolio</h2><p>At your selected retirement age</p></div><span className="round-icon"><TrendingUp size={18}/></span></div><div className="projection-value large">{masked(futureValue)}</div><div className="projection-caption">Illustrative future value at age {data.goal.age}</div><div className="projection-chart"><div className="chart-grid"><span/><span/><span/><span/></div><div className="chart-bars">{Array.from({length:Math.max(1,Math.min(30,data.goal.age-data.goal.currentAge))},(_,i)=>{const t=(i+1)/Math.max(1,data.goal.age-data.goal.currentAge);return <div key={i} style={{height:`${Math.max(4,Math.pow(t,1.45)*100)}%`}}/>})}</div></div><div className="chart-foot"><span>Today · age {data.goal.currentAge}</span><span>Age {data.goal.age}</span></div><div className="projection-summary"><div><span>Current accounts</span><b>{masked(investments)}</b></div><div><span>Monthly contribution</span><b>{masked(data.goal.monthlyContribution)}</b></div><div><span>Goal progress</span><b>{Math.round(futureValue/Math.max(1,data.goal.target)*100)}%</b></div></div></section></div></>}

        {page === 'Settings' && <section className="panel settings-panel"><div className="panel-heading"><div><h2>Workspace settings</h2><p>Your information is stored in this browser on this device.</p></div><span className="round-icon"><ShieldCheck size={18}/></span></div><div className="settings-row"><span><b>Privacy</b><small>No bank credentials or account connections are used.</small></span><span className="type-pill">Local only</span></div><div className="settings-row"><span><b>Export your data</b><small>Download your accounts, assets, debts and assumptions as JSON.</small></span><button className="button secondary" onClick={exportData}><Download size={15}/> Export</button></div><div className="settings-row"><span><b>Reset demo data</b><small>Replace your current browser data with the original sample workspace.</small></span><button className="button danger" onClick={()=>{if(confirm('Replace your current data with the sample data?')){setData(starter);notify('Sample data restored.')}}}>Reset data</button></div></section>}
        <footer className="footer"><span>© 2026 Patrimony</span><span><ShieldCheck size={13}/> Your wealth. Your view. Your control.</span></footer>
      </div>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="modal"><div className="modal-head"><div><h2>{modal==='account'?'Add an account':modal==='asset'?'Add an asset':'Add a liability'}</h2><p>Enter the details to include in your overview.</p></div><button className="icon-button" onClick={()=>setModal('')}><X size={19}/></button></div><label>Name<input autoFocus value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})} placeholder={modal==='account'?'e.g. Traditional IRA':modal==='asset'?'e.g. Rental property':'e.g. Student loan'}/></label>{modal==='account'&&<><label>Institution<input value={form.institution||''} onChange={e=>setForm({...form,institution:e.target.value})} placeholder="Bank or provider"/></label><label>Account type<select value={form.kind||'Investment'} onChange={e=>setForm({...form,kind:e.target.value})}><option>Investment</option><option>Retirement</option><option>Cash</option><option>Other</option></select></label></>}{modal==='asset'&&<label>Category<select value={form.category||'Real estate'} onChange={e=>setForm({...form,category:e.target.value})}><option>Real estate</option><option>Vehicle</option><option>Business</option><option>Personal property</option><option>Other</option></select></label>}<label>{modal==='debt'?'Outstanding balance':'Current value'}<input type="number" min="0" step="0.01" value={form.amount||''} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00"/></label><div className="modal-actions"><button className="button secondary" onClick={()=>setModal('')}>Cancel</button><button className="button primary" onClick={addRecord}>Save record</button></div></div></div>}
    {toast&&<div className="toast"><ShieldCheck size={16}/>{toast}</div>}
  </div>;
}

function Metric({icon:Icon,label,value,note,tone}) { return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={18}/></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></div>; }
function NumberField({label,value,onChange,prefix,suffix}) { return <label className="number-field"><span>{label}</span><div>{prefix&&<i>{prefix}</i>}<input type="number" value={value} onChange={e=>onChange(Number(e.target.value))}/>{suffix&&<i>{suffix}</i>}</div></label>; }
export default App;