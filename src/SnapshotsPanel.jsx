import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

function formatAmount(value) {
  return value == null ? '—' : currency.format(Number(value));
}

export default function SnapshotsPanel({ totals }) {
  const [user, setUser] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (!active) return;
        if (error) setMessage({ text: error.message, type: 'error' });
        setUser(session?.user ?? null);
      })
      .catch((error) => {
        if (active) {
          setMessage({
            text: error instanceof Error ? error.message : 'Unable to load your session.',
            type: 'error',
          });
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setMessage(null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) {
      setSnapshots([]);
      return undefined;
    }

    let active = true;
    setSnapshots([]);
    setLoading(true);
    supabase
      .from('wealth_snapshots')
      .select('id, net_worth, total_assets, total_liabilities, notes, snapshot_date, created_at')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setMessage({ text: `Unable to load snapshots: ${error.message}`, type: 'error' });
          setSnapshots([]);
        } else {
          setSnapshots(data ?? []);
        }
      })
      .catch((error) => {
        if (active) {
          setMessage({
            text: error instanceof Error ? error.message : 'Unable to load snapshots.',
            type: 'error',
          });
          setSnapshots([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, reloadToken]);

  async function saveSnapshot(event) {
    event.preventDefault();
    if (!supabase || !user) {
      setMessage({ text: 'Sign in before saving a snapshot.', type: 'error' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const { error } = await supabase.from('wealth_snapshots').insert({
        user_id: user.id,
        net_worth: totals.netWorth,
        total_assets: totals.totalAssets,
        total_liabilities: totals.totalLiabilities,
        notes: notes.trim() || null,
      });
      if (error) {
        setMessage({ text: `Unable to save snapshot: ${error.message}`, type: 'error' });
        return;
      }

      setNotes('');
      setMessage({ text: 'Snapshot saved.', type: 'success' });
      setReloadToken((token) => token + 1);
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : 'Unable to save snapshot.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel snapshot-page">
      <div className="snapshot-summary">
        <h2>Save a snapshot of your current wealth</h2>
        <p>These totals come from your accounts, assets, and liabilities in Patrimony.</p>
        <div className="snapshot-values">
          <div><small>Net worth</small><strong>{formatAmount(totals.netWorth)}</strong></div>
          <div><small>Total assets</small><strong>{formatAmount(totals.totalAssets)}</strong></div>
          <div><small>Total liabilities</small><strong>{formatAmount(totals.totalLiabilities)}</strong></div>
        </div>
        {!supabase ? (
          <p className="snapshots-info">
            Configure the Supabase URL and anon key in <code>.env.local</code> to save snapshots.
          </p>
        ) : !user ? (
          <p className="snapshots-info">
            Sign in with Google or GitHub using the Sign in control to save and view your snapshots.
          </p>
        ) : (
          <>
            <p className="snapshots-user">Signed in as {user.email || 'your account'}</p>
            <form className="snapshot-form" onSubmit={saveSnapshot}>
              <label>
                Notes <span>Optional</span>
                <textarea
                  value={notes}
                  maxLength={2000}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Add context for this snapshot"
                />
              </label>
              <button className="snapshot-save" type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save current snapshot'}
              </button>
            </form>
          </>
        )}
        {message && (
          <p className={`snapshot-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </div>

      {supabase && user && (
        <div className="snapshot-list">
          <h3>Your snapshots</h3>
          {loading ? (
            <p className="snapshots-info">Loading snapshots…</p>
          ) : snapshots.length === 0 ? (
            <p className="snapshots-info">No snapshots yet. Save your current totals above.</p>
          ) : (
            snapshots.map((snapshot) => (
              <article className="snapshot-item" key={snapshot.id}>
                <div className="snapshot-item-head">
                  <strong>{formatAmount(snapshot.net_worth)}</strong>
                  <time dateTime={snapshot.created_at}>
                    {new Date(snapshot.created_at).toLocaleString()}
                  </time>
                </div>
                <p>
                  Assets: {formatAmount(snapshot.total_assets)}
                  <span aria-hidden="true"> · </span>
                  Liabilities: {formatAmount(snapshot.total_liabilities)}
                </p>
                {snapshot.notes && <p className="snapshot-notes">{snapshot.notes}</p>}
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
