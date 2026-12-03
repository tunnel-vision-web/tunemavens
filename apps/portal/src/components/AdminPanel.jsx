import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../lib/api.js';
import CMSEditor from './CMSEditor.jsx';
import AdminSEOPanel from './AdminSEOPanel.jsx';
import SentinelPanel from './SentinelPanel.jsx';
import AdminBugReportsPanel from './AdminBugReportsPanel.jsx';
import AdminCareersPanel from './AdminCareersPanel.jsx';
import ExpandableTableWrap from './common/ExpandableTableModal.jsx';
import {
  Users, ChartBar as BarChart2, Settings, Search, Funnel as Filter,
  ChevronDown, ChevronUp, Pencil as Edit2, Shield, CreditCard,
  CircleAlert as AlertCircle, TrendingUp,
  Eye, RefreshCw, Download, X,
  Activity, Zap, Mail, Phone,
  ChevronLeft, ChevronRight, Star,
  UserCheck, UserX, ArrowUp, ArrowDown,
  FileText, Bug, Briefcase
} from 'lucide-react';

const TUNEMAVENS_LOGO = '/tunemavens-logo-white.png';

// ── TuneMavens Plans, Portals & Credit Presets ───────────────────
const PLANS = ['free', 'starter', 'artist', 'creator', 'label', 'pro'];
const PORTALS = ['global', 'artists', 'djs', 'labels', 'producers'];
const PLAN_CREDITS = {
  free: 150,
  starter: 150,
  artist: 600,
  creator: 600,
  label: 2500,
  pro: 2500,
  enterprise: 20000,
};

export const CREDIT_PRESETS = [
  { label: 'Starter Boost', credits: 50, desc: 'Minor compensation or trial extension' },
  { label: 'Release Grant', credits: 150, desc: 'Single release onboarding or support resolution' },
  { label: 'Artist Boost', credits: 500, desc: 'EP/Album drop, partnership or curator reward' },
  { label: 'Label Grant', credits: 1000, desc: 'Roster onboarding, enterprise trial or major resolution' },
];

const HERO_OVERRIDE_KEYS = ['global', 'artists', 'djs', 'labels', 'producers'];

const ADMIN_ROLES = {
  super_admin: { label: 'Super Admin', color: '#f59e0b', perms: ['all'] },
  admin: { label: 'Admin', color: '#10b981', perms: ['users', 'credits', 'analytics', 'cms'] },
  support: { label: 'Support', color: '#22d3ee', perms: ['users.read', 'credits.limited'] },
  finance: { label: 'Finance', color: '#10b981', perms: ['payments', 'analytics.revenue'] },
};

// ── Helpers ───────────────────────────────────────────────────────
function Badge({ color, children }) {
  const colors = {
    free: '#9096b8',
    starter: '#9096b8',
    artist: '#c084fc',
    creator: '#10b981',
    label: '#f59e0b',
    pro: '#f59e0b',
    global: '#10b981',
    artists: '#c084fc',
    djs: '#22d3ee',
    labels: '#f59e0b',
    producers: '#f43f5e',
    music: '#22d3ee',
    business: '#10b981',
    active: '#10b981',
    inactive: '#ef4444',
    suspended: '#f59e0b',
    super_admin: '#f59e0b',
    admin: '#10b981',
    support: '#22d3ee',
    finance: '#10b981',
    open: '#f59e0b',
    in_progress: '#22d3ee',
    resolved: '#10b981',
    closed: '#9096b8',
  };
  const c = colors[color] || color || '#9096b8';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: '3px',
        fontSize: '11px',
        fontWeight: 600,
        background: `${c}22`,
        color: c,
        border: `1px solid ${c}44`,
      }}
    >
      {children}
    </span>
  );
}

function StatCard({ label, value, sub, icon: Icon, color, trend }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" style={{ background: `${color}22`, color }}>
        <Icon size={18} />
      </div>
      <div className="admin-stat-body">
        <div className="admin-stat-value">{value}</div>
        <div className="admin-stat-label">{label}</div>
        {sub && <div className="admin-stat-sub">{sub}</div>}
      </div>
      {trend !== undefined && (
        <div className={`admin-stat-trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

function Modal({ title, onClose, children, width = 560 }) {
  return (
    <div className="admin-modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="admin-modal" style={{ maxWidth: width }}>
        <div className="admin-modal-header">
          <h3>{title}</h3>
          <button type="button" className="admin-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="admin-modal-body">{children}</div>
      </div>
    </div>
  );
}

function Pagination({ page, total, perPage, onChange }) {
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) return null;
  return (
    <div className="admin-pagination">
      <span className="admin-pagination-info">
        {(page - 1) * perPage + 1}-{Math.min(page * perPage, total)} of {total}
      </span>
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="admin-page-btn">
        <ChevronLeft size={14} />
      </button>
      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
        let p = i + 1;
        if (totalPages > 5) {
          if (page <= 3) p = i + 1;
          else if (page >= totalPages - 2) p = totalPages - 4 + i;
          else p = page - 2 + i;
        }
        return (
          <button
            type="button"
            key={p}
            className={`admin-page-btn ${p === page ? 'active' : ''}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        );
      })}
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className="admin-page-btn">
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

function getUserDisplayName(u) {
  const combo = `${u?.first_name || ''} ${u?.last_name || ''}`.trim();
  return combo || u?.name || u?.email || 'User';
}

function getUserInitials(u) {
  const fn = u?.first_name?.[0] || '';
  const ln = u?.last_name?.[0] || '';
  if (fn || ln) return (fn + ln).toUpperCase();
  return (u?.name?.[0] || u?.email?.[0] || 'U').toUpperCase();
}

// ── Users Panel ───────────────────────────────────────────────────
function UsersPanel({ addToast, adminRole }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ plan: '', portal: '', status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [creditUser, setCreditUser] = useState(null);
  const [bulkPlanValue, setBulkPlanValue] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const PER_PAGE = 25;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(PER_PAGE),
        sort_by: sortBy,
        sort_dir: sortDir,
        ...(search && { search }),
        ...(filters.plan && { plan: filters.plan }),
        ...(filters.portal && { portal: filters.portal }),
        ...(filters.status && { status: filters.status }),
      });
      const res = await api.get(`/api/admin/users?${params}`);
      setUsers(res.data?.users || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toastRef.current?.('Failed to load users', err.response?.data?.detail || '', 'error');
    }
    setLoading(false);
  }, [page, search, filters, sortBy, sortDir]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <ChevronDown size={12} style={{ opacity: 0.3 }} />;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  const toggleSelect = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected((s) => (s.length === users.length ? [] : users.map((u) => u.id)));

  const handleExport = async () => {
    try {
      const res = await api.get('/api/admin/users/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tunemavens-users-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toastRef.current?.('CSV Exported', 'Downloaded user directory CSV', 'success');
    } catch {
      toastRef.current?.('Export failed', '', 'error');
    }
  };

  const handleBulkAction = async (action, value = null) => {
    if (!selected.length) return;
    if (action === 'export') {
      handleExport();
      return;
    }
    try {
      await api.post('/api/admin/users/bulk', { user_ids: selected, action, ...(value ? { value } : {}) });
      toastRef.current?.(`Bulk ${action} complete`, `${selected.length} users updated`, 'success');
      setSelected([]);
      fetchUsers();
    } catch (err) {
      toastRef.current?.('Bulk action failed', err.response?.data?.detail || '', 'error');
    }
  };

  return (
    <div className="admin-panel-content" data-testid="admin-users-panel">
      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={14} className="admin-search-icon" />
          <input
            className="admin-search"
            placeholder="Search by name, artist/stage name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <button type="button" className={`admin-btn-icon ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters((f) => !f)}>
          <Filter size={14} /> Filters
          {Object.values(filters).some(Boolean) && <span className="admin-filter-dot" />}
        </button>
        <button type="button" className="admin-btn-icon" onClick={fetchUsers} title="Refresh users">
          <RefreshCw size={14} />
        </button>
        <button type="button" className="admin-btn-icon" onClick={handleExport}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {showFilters && (
        <div className="admin-filters">
          <select className="admin-select" value={filters.plan} onChange={(e) => setFilters((f) => ({ ...f, plan: e.target.value }))}>
            <option value="">All plans</option>
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
          <select className="admin-select" value={filters.portal} onChange={(e) => setFilters((f) => ({ ...f, portal: e.target.value }))}>
            <option value="">All portals</option>
            {PORTALS.map((p) => (
              <option key={p} value={p}>
                {p.toUpperCase()}
              </option>
            ))}
          </select>
          <select className="admin-select" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <button type="button" className="admin-btn-text" onClick={() => setFilters({ plan: '', portal: '', status: '' })}>
            Clear
          </button>
        </div>
      )}

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="admin-bulk-bar">
          <span>{selected.length} selected</span>
          <button type="button" className="admin-btn-sm" onClick={() => handleBulkAction('activate')}>
            Activate
          </button>
          <button type="button" className="admin-btn-sm" onClick={() => handleBulkAction('suspend')}>
            Suspend
          </button>
          <select
            className="admin-select"
            value={bulkPlanValue}
            onChange={(e) => {
              const val = e.target.value;
              setBulkPlanValue(val);
              if (val) {
                handleBulkAction('plan_change', val);
                setBulkPlanValue('');
              }
            }}
          >
            <option value="">Change Plan...</option>
            {PLANS.map((p) => (
              <option key={p} value={p}>
                Set {p}
              </option>
            ))}
          </select>
          <button type="button" className="admin-btn-sm" onClick={() => handleBulkAction('export')}>
            Export CSV
          </button>
          {(!adminRole || adminRole === 'super_admin') && (
            <button type="button" className="admin-btn-sm danger" onClick={() => handleBulkAction('delete')}>
              Delete
            </button>
          )}
          <button type="button" className="admin-btn-text" onClick={() => setSelected([])}>
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <ExpandableTableWrap title="Platform Users" subtitle={`${total} registered account(s)`}>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" checked={selected.length === users.length && users.length > 0} onChange={toggleAll} />
              </th>
              <th onClick={() => toggleSort('first_name')} className="sortable">
                Name / Artist <SortIcon col="first_name" />
              </th>
              <th onClick={() => toggleSort('email')} className="sortable">
                Email <SortIcon col="email" />
              </th>
              <th onClick={() => toggleSort('plan')} className="sortable">
                Plan <SortIcon col="plan" />
              </th>
              <th onClick={() => toggleSort('credits')} className="sortable">
                Credits <SortIcon col="credits" />
              </th>
              <th>Portal</th>
              <th onClick={() => toggleSort('created_at')} className="sortable">
                Joined <SortIcon col="created_at" />
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="admin-table-empty">
                  <span className="spinner" /> Loading TuneMavens accounts...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={8} className="admin-table-empty">
                  No users found matching criteria
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const allowance = PLAN_CREDITS[u.plan || 'starter'] || 150;
                return (
                  <tr key={u.id} className={selected.includes(u.id) ? 'selected' : ''}>
                    <td>
                      <input type="checkbox" checked={selected.includes(u.id)} onChange={() => toggleSelect(u.id)} />
                    </td>
                    <td>
                      <div className="admin-user-cell">
                        <div className="admin-avatar-sm">{getUserInitials(u)}</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{getUserDisplayName(u)}</div>
                          {u.brand_name && <div style={{ fontSize: '11px', color: 'var(--mu2)' }}>{u.brand_name}</div>}
                        </div>
                        {u.suspended && <Badge color="suspended">Suspended</Badge>}
                        {u.admin_role && <Badge color={u.admin_role}>{ADMIN_ROLES[u.admin_role]?.label || u.admin_role}</Badge>}
                        {!u.admin_role && u.is_admin && <Badge color="admin">Admin</Badge>}
                      </div>
                    </td>
                    <td className="admin-muted">{u.email}</td>
                    <td>
                      <Badge color={u.plan}>{u.plan}</Badge>
                    </td>
                    <td>
                      <div className="admin-credits-cell">
                        <span>{(u.credits || 0).toLocaleString()}</span>
                        <div className="admin-credits-mini-bar">
                          <div style={{ width: `${Math.min(((u.credits || 0) / allowance) * 100, 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge color={u.portal}>{u.portal || 'artists'}</Badge>
                    </td>
                    <td className="admin-muted">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" className="admin-action-btn" title="View Drawer" onClick={() => setViewUser(u)}>
                          <Eye size={13} />
                        </button>
                        <button type="button" className="admin-action-btn" title="Edit User" onClick={() => setEditUser(u)}>
                          <Edit2 size={13} />
                        </button>
                        <button type="button" className="admin-action-btn" title="Grant Credits" onClick={() => setCreditUser(u)}>
                          <Zap size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      </ExpandableTableWrap>

      <Pagination page={page} total={total} perPage={PER_PAGE} onChange={setPage} />

      {viewUser && (
        <UserDetailDrawer
          user={viewUser}
          onClose={() => setViewUser(null)}
          onEdit={(u) => {
            setViewUser(null);
            setEditUser(u);
          }}
          onCredit={(u) => {
            setViewUser(null);
            setCreditUser(u);
          }}
          addToast={addToast}
          onRefresh={fetchUsers}
        />
      )}
      {editUser && <UserEditModal user={editUser} onClose={() => setEditUser(null)} addToast={addToast} onRefresh={fetchUsers} />}
      {creditUser && <CreditGrantModal user={creditUser} onClose={() => setCreditUser(null)} addToast={addToast} onRefresh={fetchUsers} />}
    </div>
  );
}

// ── User Detail Slide-Over Drawer ─────────────────────────────────
function UserDetailDrawer({ user, onClose, onEdit, onCredit, addToast, onRefresh }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [tab, setTab] = useState('overview');
  const [activity, setActivity] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState(user.admin_notes || []);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    if (tab === 'activity') {
      api
        .get(`/api/admin/users/${user.id}/activity`)
        .then((res) => setActivity(res.data?.activities || []))
        .catch(() => {});
    }
    if (tab === 'billing') {
      api
        .get(`/api/admin/users/${user.id}/transactions`)
        .then((res) => setTransactions(res.data?.transactions || []))
        .catch(() => {});
    }
  }, [tab, user.id]);

  const addNote = async () => {
    if (!newNote.trim()) return;
    setAddingNote(true);
    try {
      const res = await api.post(`/api/admin/users/${user.id}/notes`, { note: newNote });
      setNotes(res.data?.notes || []);
      setNewNote('');
      toastRef.current?.('Note added', '', 'success');
    } catch {
      toastRef.current?.('Failed to add note', '', 'error');
    }
    setAddingNote(false);
  };

  const handleSuspend = async () => {
    try {
      const res = await api.post(`/api/admin/users/${user.id}/suspend`);
      toastRef.current?.(res.data?.suspended ? 'User suspended' : 'User reactivated', '', 'success');
      onRefresh();
      onClose();
    } catch {
      toastRef.current?.('Status update failed', '', 'error');
    }
  };

  const allowance = PLAN_CREDITS[user.plan || 'starter'] || 150;
  const creditPercent = Math.min(Math.round(((user.credits || 0) / allowance) * 100), 100);

  return (
    <div className="admin-drawer-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="admin-drawer" data-testid="admin-user-detail-drawer">
        <div className="admin-modal-header">
          <h3>User Profile — {getUserDisplayName(user)}</h3>
          <button type="button" className="admin-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          <div className="admin-user-detail">
            <div className="admin-user-detail-header">
              <div className="admin-avatar-lg">{getUserInitials(user)}</div>
              <div className="admin-user-detail-info">
                <div className="admin-user-detail-name">{getUserDisplayName(user)}</div>
                <div className="admin-user-detail-meta">
                  <span>
                    <Mail size={12} /> {user.email}
                  </span>
                  {user.phone && (
                    <span>
                      <Phone size={12} /> {user.phone}
                    </span>
                  )}
                </div>
                <div className="admin-user-detail-badges">
                  <Badge color={user.plan}>{user.plan}</Badge>
                  <Badge color={user.portal}>{user.portal}</Badge>
                  {user.suspended && <Badge color="suspended">Suspended</Badge>}
                  {user.admin_role && <Badge color={user.admin_role}>{ADMIN_ROLES[user.admin_role]?.label}</Badge>}
                </div>
              </div>
              <div className="admin-user-detail-actions">
                <button type="button" className="admin-btn-sm" onClick={() => onEdit(user)}>
                  <Edit2 size={12} /> Edit
                </button>
                <button type="button" className="admin-btn-sm" onClick={() => onCredit(user)}>
                  <Zap size={12} /> Credits
                </button>
                <button type="button" className="admin-btn-sm danger" onClick={handleSuspend}>
                  {user.suspended ? <UserCheck size={12} /> : <UserX size={12} />}
                  {user.suspended ? 'Activate' : 'Suspend'}
                </button>
              </div>
            </div>

            <div className="admin-detail-tabs">
              {['overview', 'activity', 'billing', 'notes'].map((t) => (
                <button
                  type="button"
                  key={t}
                  className={`admin-detail-tab ${tab === t ? 'active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="admin-detail-grid">
                <div className="admin-detail-card">
                  <div className="admin-detail-card-title">Unified Credits</div>
                  <div className="admin-detail-big">{(user.credits || 0).toLocaleString()}</div>
                  <div className="admin-mini-bar">
                    <div style={{ width: `${creditPercent}%` }} />
                  </div>
                  <div className="admin-muted" style={{ fontSize: 11 }}>
                    {creditPercent}% of {allowance.toLocaleString()} tier benchmark
                  </div>
                </div>
                <div className="admin-detail-card">
                  <div className="admin-detail-card-title">Studio &amp; Distro Runs</div>
                  <div className="admin-detail-big">{(user.ai_runs || 0) + (user.distro_runs || 0)}</div>
                  <div className="admin-muted" style={{ fontSize: 11 }}>
                    Lifetime AI &amp; release operations
                  </div>
                </div>
                <div className="admin-detail-card">
                  <div className="admin-detail-card-title">Active Apps</div>
                  <div className="admin-detail-big">{user.apps?.length || 0}</div>
                  <div className="admin-muted" style={{ fontSize: 11 }}>
                    {user.apps?.join(', ') || 'None'}
                  </div>
                </div>
                <div className="admin-detail-card">
                  <div className="admin-detail-card-title">Joined</div>
                  <div className="admin-detail-big">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-'}
                  </div>
                </div>
                <div className="admin-detail-card" style={{ gridColumn: '1 / -1' }}>
                  <div className="admin-detail-card-title">Artist / Brand Bio</div>
                  <div className="admin-muted">{user.bio || 'No bio set'}</div>
                </div>
              </div>
            )}

            {tab === 'activity' && (
              <div className="admin-activity-list">
                {activity.length === 0 ? (
                  <div className="admin-empty">No recent activity logged yet</div>
                ) : (
                  activity.map((a, i) => (
                    <div key={i} className="admin-activity-item">
                      <div className="admin-activity-dot" />
                      <div>
                        <div className="admin-activity-text">
                          {(a.type || 'Action').replace(/_/g, ' ')} {a.tool_id ? `— ${a.tool_id}` : ''}
                        </div>
                        <div className="admin-activity-time">
                          {a.created_at ? new Date(a.created_at).toLocaleString() : '-'}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'billing' && (
              <div>
                {transactions.length === 0 ? (
                  <div className="admin-empty">No credit or payment transactions</div>
                ) : (
                  transactions.map((t, i) => (
                    <div key={i} className="admin-tx-row">
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          {t.plan ? String(t.plan).replace(/_/g, ' ') : 'Credit Top-Up'}
                          {t.credits ? ` (+${t.credits} cr)` : ''}
                        </div>
                        <div className="admin-muted" style={{ fontSize: 11 }}>
                          {t.created_at ? new Date(t.created_at).toLocaleString() : '-'}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>KES {(t.amount || 0).toLocaleString()}</div>
                        <Badge color={t.status === 'completed' ? 'active' : 'suspended'}>{t.status || 'completed'}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'notes' && (
              <div>
                <div className="admin-notes-list">
                  {notes.length === 0 ? (
                    <div className="admin-empty">No internal admin notes yet</div>
                  ) : (
                    notes.map((n, i) => (
                      <div key={i} className="admin-note-item">
                        <div className="admin-note-text">{typeof n === 'string' ? n : n.note}</div>
                        <div className="admin-note-meta">
                          {n.admin_name ? `${n.admin_name} · ` : ''}
                          {n.created_at ? new Date(n.created_at).toLocaleString() : 'Just now'}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="admin-note-input">
                  <textarea
                    className="admin-textarea"
                    placeholder="Add an internal support or finance note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={2}
                  />
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={addNote}
                    disabled={addingNote || !newNote.trim()}
                  >
                    {addingNote ? 'Saving...' : 'Add Note'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

// ── User Edit Modal ───────────────────────────────────────────────
function UserEditModal({ user, onClose, addToast, onRefresh }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [form, setForm] = useState({
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    phone: user.phone || '',
    plan: user.plan || 'starter',
    portal: user.portal || 'artists',
    brand_name: user.brand_name || '',
    bio: user.bio || '',
    admin_role: user.admin_role || '',
  });
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState({});

  const handleChange = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setChanges((c) => ({ ...c, [k]: { from: user[k], to: v } }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/api/admin/users/${user.id}`, { ...form, audit_changes: changes });
      toastRef.current?.('User updated', 'Changes saved and logged to immutable audit trail', 'success');
      onRefresh();
      onClose();
    } catch (e) {
      toastRef.current?.('Failed to update', e.response?.data?.detail || '', 'error');
    }
    setSaving(false);
  };

  const fields = [
    { key: 'first_name', label: 'First Name' },
    { key: 'last_name', label: 'Last Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'phone', label: 'Phone' },
    { key: 'brand_name', label: 'Artist / Stage / Label Name' },
  ];

  return (
    <Modal title="Edit TuneMavens User" onClose={onClose}>
      <div className="admin-form">
        <div className="admin-form-grid">
          {fields.map((f) => (
            <div key={f.key} className="form-group">
              <label className="form-label">{f.label}</label>
              <input
                type={f.type || 'text'}
                className={`form-input admin-search ${changes[f.key] ? 'changed' : ''}`}
                style={{ paddingLeft: '12px' }}
                value={form[f.key]}
                onChange={(e) => handleChange(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea
            className="admin-textarea"
            value={form.bio}
            onChange={(e) => handleChange('bio', e.target.value)}
            rows={2}
          />
        </div>
        <div className="admin-form-row">
          <div className="form-group">
            <label className="form-label">Plan</label>
            <select
              className={`admin-select ${changes.plan ? 'changed' : ''}`}
              value={form.plan}
              onChange={(e) => handleChange('plan', e.target.value)}
            >
              {PLANS.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Portal</label>
            <select
              className={`admin-select ${changes.portal ? 'changed' : ''}`}
              value={form.portal}
              onChange={(e) => handleChange('portal', e.target.value)}
            >
              {PORTALS.map((p) => (
                <option key={p} value={p}>
                  {p.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Admin RBAC Role</label>
            <select
              className={`admin-select ${changes.admin_role ? 'changed' : ''}`}
              value={form.admin_role}
              onChange={(e) => handleChange('admin_role', e.target.value)}
            >
              <option value="">— Standard User —</option>
              {Object.entries(ADMIN_ROLES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {Object.keys(changes).length > 0 && (
          <div className="admin-change-log">
            <div className="admin-change-log-title">
              <AlertCircle size={13} /> Pending changes (will be audit-logged)
            </div>
            {Object.entries(changes).map(([k, { from, to }]) => (
              <div key={k} className="admin-change-item">
                <span className="admin-change-field">{k}</span>
                <span className="admin-change-from">{String(from ?? '') || '(empty)'}</span>
                <span>→</span>
                <span className="admin-change-to">{String(to ?? '') || '(empty)'}</span>
              </div>
            ))}
          </div>
        )}
        <div className="admin-modal-footer">
          <button type="button" className="admin-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={handleSave}
            disabled={saving || !Object.keys(changes).length}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ── Credit Grant Modal ────────────────────────────────────────────
function CreditGrantModal({ user, onClose, addToast, onRefresh }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [method, setMethod] = useState('preset');
  const [preset, setPreset] = useState(CREDIT_PRESETS[0]);
  const [custom, setCustom] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const handleGrant = async () => {
    const amount = method === 'preset' ? preset?.credits : parseInt(custom, 10);
    if (!amount || amount <= 0) {
      toastRef.current?.('Enter a valid amount', '', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post(`/api/admin/users/${user.id}/grant-credits`, {
        method,
        preset_label: method === 'preset' ? preset?.label : 'Custom Grant',
        credits: amount,
        note,
      });
      toastRef.current?.('Credits granted!', `${amount} credits added to ${getUserDisplayName(user)}`, 'success');
      onRefresh();
      onClose();
    } catch (e) {
      toastRef.current?.('Grant failed', e.response?.data?.detail || '', 'error');
    }
    setSaving(false);
  };

  const allowance = PLAN_CREDITS[user.plan || 'starter'] || 150;

  return (
    <Modal title={`Grant Credits — ${getUserDisplayName(user)}`} onClose={onClose} width={480}>
      <div className="admin-credit-modal">
        <div className="admin-credit-current">
          <div className="admin-credit-current-label">Current Unified Credit Balance</div>
          <div className="admin-credit-current-value">{(user.credits || 0).toLocaleString()} credits</div>
          <div className="admin-mini-bar" style={{ marginTop: 8 }}>
            <div style={{ width: `${Math.min(((user.credits || 0) / allowance) * 100, 100)}%` }} />
          </div>
        </div>

        <div className="admin-method-tabs">
          <button
            type="button"
            className={`admin-method-tab ${method === 'preset' ? 'active' : ''}`}
            onClick={() => setMethod('preset')}
          >
            TuneMavens Presets
          </button>
          <button
            type="button"
            className={`admin-method-tab ${method === 'custom' ? 'active' : ''}`}
            onClick={() => setMethod('custom')}
          >
            Custom Amount
          </button>
        </div>

        {method === 'preset' && (
          <div className="admin-preset-grid">
            {CREDIT_PRESETS.map((p) => (
              <button
                type="button"
                key={p.label}
                className={`admin-preset-card ${preset?.label === p.label ? 'active' : ''}`}
                onClick={() => setPreset(p)}
              >
                <div className="admin-preset-credits">{p.credits.toLocaleString()}</div>
                <div className="admin-preset-label">{p.label}</div>
                <div className="admin-preset-desc">{p.desc}</div>
              </button>
            ))}
          </div>
        )}

        {method === 'custom' && (
          <div className="form-group">
            <label className="form-label">Credits to grant</label>
            <input
              type="number"
              className="form-input admin-search"
              style={{ paddingLeft: '12px' }}
              placeholder="e.g. 250"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              min={1}
            />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Internal note (optional)</label>
          <input
            type="text"
            className="form-input admin-search"
            style={{ paddingLeft: '12px' }}
            placeholder="Reason for grant (sent to user inbox & audit log)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div className="admin-modal-footer">
          <button type="button" className="admin-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={handleGrant}
            disabled={saving || (method === 'preset' && !preset) || (method === 'custom' && !custom)}
          >
            {saving ? 'Granting...' : `Grant ${method === 'preset' ? preset?.credits || 0 : custom || 0} Credits`}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ── Analytics Panel ───────────────────────────────────────────────
function AnalyticsPanel({ addToast }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState('30d');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/api/admin/analytics/overview?range=${range}`);
      setStats(res.data || {});
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to load analytics';
      setError(msg);
      toastRef.current?.('Failed to load analytics', msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) return <div className="admin-loading"><span className="spinner" /> Loading TuneMavens analytics...</div>;
  if (error || !stats) {
    return (
      <div className="admin-panel-content" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ color: '#f87171', marginBottom: 12 }}>{error || 'No analytics data available.'}</p>
        <button type="button" className="admin-btn-primary" onClick={fetchStats}>Retry</button>
      </div>
    );
  }

  return (
    <div className="admin-panel-content" data-testid="admin-analytics-panel">
      <div className="admin-range-tabs">
        {[['7d', '7 days'], ['30d', '30 days'], ['90d', '90 days'], ['all', 'All time']].map(([v, l]) => (
          <button
            type="button"
            key={v}
            className={`admin-range-tab ${range === v ? 'active' : ''}`}
            onClick={() => setRange(v)}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="admin-stats-grid">
        <StatCard label="Total Users" value={(stats.total_users || 0).toLocaleString()} icon={Users} color="#10b981" trend={stats.user_growth} />
        <StatCard label="Active (30d)" value={(stats.active_users || 0).toLocaleString()} icon={Activity} color="#22d3ee" />
        <StatCard label="New This Period" value={(stats.new_users || 0).toLocaleString()} icon={TrendingUp} color="#c084fc" trend={stats.new_user_trend} />
        <StatCard label="AI & Distro Runs" value={((stats.total_ai_runs || 0) + (stats.total_distribution_runs || 0)).toLocaleString()} icon={Zap} color="#f59e0b" />
        <StatCard label="Credits Granted" value={(stats.credits_granted || 0).toLocaleString()} icon={Star} color="#f43f5e" />
        <StatCard label="Revenue (KES)" value={(stats.revenue || 0).toLocaleString()} icon={CreditCard} color="#10b981" trend={stats.revenue_trend} />
      </div>

      <div className="admin-analytics-row">
        <div className="admin-analytics-card">
          <div className="admin-analytics-card-title">Users by Plan Tier</div>
          {[
            { label: 'Free / Starter', count: stats.by_plan?.free || 0, color: '#9096b8' },
            { label: 'Artist / Creator', count: stats.by_plan?.creator || 0, color: '#c084fc' },
            { label: 'Label / Pro', count: stats.by_plan?.pro || 0, color: '#f59e0b' },
          ].map(({ label, count, color }) => {
            const pct = stats.total_users ? Math.round((count / stats.total_users) * 100) : 0;
            return (
              <div key={label} className="admin-bar-row">
                <span className="admin-bar-label" style={{ width: '96px' }}>{label}</span>
                <div className="admin-bar-track">
                  <div className="admin-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="admin-bar-value">{count.toLocaleString()} ({pct}%)</span>
              </div>
            );
          })}
        </div>

        <div className="admin-analytics-card">
          <div className="admin-analytics-card-title">Users by Music Portal</div>
          {[
            { label: 'Artists', count: stats.by_portal?.artists || 0, color: '#c084fc' },
            { label: 'DJs', count: stats.by_portal?.djs || 0, color: '#22d3ee' },
            { label: 'Labels', count: stats.by_portal?.labels || 0, color: '#f59e0b' },
            { label: 'Producers', count: stats.by_portal?.producers || 0, color: '#f43f5e' },
          ].map(({ label, count, color }) => {
            const pct = stats.total_users ? Math.round((count / stats.total_users) * 100) : 0;
            return (
              <div key={label} className="admin-bar-row">
                <span className="admin-bar-label">{label}</span>
                <div className="admin-bar-track">
                  <div className="admin-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="admin-bar-value">{count.toLocaleString()} ({pct}%)</span>
              </div>
            );
          })}
        </div>

        <div className="admin-analytics-card">
          <div className="admin-analytics-card-title">Top Studio Modules</div>
          {(stats.top_tools || []).map(({ tool_id, count }, i) => {
            const max = stats.top_tools?.[0]?.count || 1;
            const pct = Math.round((count / max) * 100);
            const colors = ['#10b981', '#c084fc', '#22d3ee', '#f59e0b', '#f43f5e'];
            return (
              <div key={tool_id} className="admin-bar-row">
                <span className="admin-bar-label" style={{ width: '104px' }}>{tool_id}</span>
                <div className="admin-bar-track">
                  <div className="admin-bar-fill" style={{ width: `${pct}%`, background: colors[i % colors.length] }} />
                </div>
                <span className="admin-bar-value">{count.toLocaleString()}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="admin-analytics-card" style={{ marginTop: 16 }}>
        <div className="admin-analytics-card-title">Recent Ecosystem Signups</div>
        <div className="admin-signup-list">
          {(stats.recent_signups || []).map((u, i) => (
            <div key={i} className="admin-signup-row">
              <div className="admin-avatar-sm">{getUserInitials(u)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{getUserDisplayName(u)}</div>
                <div className="admin-muted" style={{ fontSize: 11 }}>{u.email}</div>
              </div>
              <Badge color={u.plan}>{u.plan}</Badge>
              <Badge color={u.portal}>{u.portal}</Badge>
              <div className="admin-muted" style={{ fontSize: 11 }}>
                {u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Audit Log Panel ───────────────────────────────────────────────
function AuditPanel({ addToast }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/admin/audit-log?page=${page}&per_page=50`);
      setLogs(res.data?.logs || []);
      setTotal(res.data?.total || 0);
    } catch {
      toastRef.current?.('Failed to load audit log', '', 'error');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const ACTION_COLORS = {
    user_edit: '#10b981',
    credit_grant: '#c084fc',
    plan_change: '#f59e0b',
    suspend: '#ef4444',
    unsuspend: '#10b981',
    delete: '#ef4444',
    note_add: '#22d3ee',
    settings_update: '#f59e0b',
  };

  return (
    <div className="admin-panel-content" data-testid="admin-audit-panel">
      <ExpandableTableWrap title="Immutable Audit Log" subtitle={`${total} recorded admin action(s)`}>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Target User</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="admin-table-empty">
                  <span className="spinner" /> Loading immutable audit logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="admin-table-empty">
                  No audit logs recorded yet
                </td>
              </tr>
            ) : (
              logs.map((l, i) => (
                <tr key={i}>
                  <td className="admin-muted" style={{ fontSize: 11 }}>
                    {l.created_at ? new Date(l.created_at).toLocaleString() : '-'}
                  </td>
                  <td style={{ fontSize: 13 }}>{l.admin_name || l.admin_id}</td>
                  <td>
                    <Badge color={ACTION_COLORS[l.action] || '#9096b8'}>
                      {(l.action || 'action').replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td style={{ fontSize: 13 }}>{l.target_user_name || l.target_user_id || '-'}</td>
                  <td className="admin-muted" style={{ fontSize: 11 }}>
                    {l.details ? JSON.stringify(l.details).slice(0, 96) : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </ExpandableTableWrap>
      <Pagination page={page} total={total} perPage={50} onChange={setPage} />
    </div>
  );
}

// ── Platform Settings Panel ───────────────────────────────────────
function AdminSettingsPanel({ addToast }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  const [settings, setSettings] = useState(null);
  const [selectedHeroScope, setSelectedHeroScope] = useState('artists');
  const [showRawHeroJson, setShowRawHeroJson] = useState(false);
  const [heroOverrideJson, setHeroOverrideJson] = useState('');
  const [heroJsonError, setHeroJsonError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/api/admin/settings')
      .then((res) => setSettings(res.data))
      .catch(() => toastRef.current?.('Failed to load settings', '', 'error'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!settings) return;
    setHeroOverrideJson(JSON.stringify(settings.hero_content_overrides || {}, null, 2));
  }, [settings]);

  const getHeroOverrides = () => settings?.hero_content_overrides || {};

  const getHeroScopeData = () => {
    const overrides = getHeroOverrides();
    const raw = overrides[selectedHeroScope] || {};
    return {
      slides: Array.isArray(raw.slides) ? raw.slides : [],
      heroImages: Array.isArray(raw.heroImages) ? raw.heroImages : [],
      heroFallbacks: Array.isArray(raw.heroFallbacks) ? raw.heroFallbacks : [],
    };
  };

  const setHeroScopeData = (scopeData) => {
    setSettings((prev) => {
      const overrides = prev?.hero_content_overrides ? { ...prev.hero_content_overrides } : {};
      const cleaned = {};
      if (Array.isArray(scopeData.slides) && scopeData.slides.length > 0) cleaned.slides = scopeData.slides;
      if (Array.isArray(scopeData.heroImages) && scopeData.heroImages.filter(Boolean).length > 0) {
        cleaned.heroImages = scopeData.heroImages.filter(Boolean);
      }
      if (Array.isArray(scopeData.heroFallbacks) && scopeData.heroFallbacks.filter(Boolean).length > 0) {
        cleaned.heroFallbacks = scopeData.heroFallbacks.filter(Boolean);
      }
      if (Object.keys(cleaned).length > 0) overrides[selectedHeroScope] = cleaned;
      else delete overrides[selectedHeroScope];
      return { ...prev, hero_content_overrides: overrides };
    });
  };

  const addHeroOverrideSlide = () => {
    const current = getHeroScopeData();
    setHeroScopeData({
      ...current,
      slides: [...current.slides, { dot: '#22d3ee', badge: '', h: '', s: '', b1: '', b1link: '', b2: '', b2link: '' }],
    });
  };

  const updateHeroOverrideSlide = (index, field, value) => {
    const current = getHeroScopeData();
    const slides = [...current.slides];
    slides[index] = { ...slides[index], [field]: value };
    setHeroScopeData({ ...current, slides });
  };

  const removeHeroOverrideSlide = (index) => {
    const current = getHeroScopeData();
    const slides = [...current.slides];
    slides.splice(index, 1);
    setHeroScopeData({ ...current, slides });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/api/admin/settings', settings);
      toastRef.current?.('Settings saved', 'Platform settings updated & audit-logged', 'success');
    } catch (err) {
      toastRef.current?.('Failed to save settings', err.response?.data?.detail || '', 'error');
    }
    setSaving(false);
  };

  const updateHeroOverridesJson = (value) => {
    setHeroOverrideJson(value);
    try {
      const parsed = JSON.parse(value);
      setHeroJsonError('');
      setSettings((s) => ({ ...s, hero_content_overrides: parsed }));
    } catch (err) {
      setHeroJsonError('Invalid JSON: ' + err.message);
    }
  };

  if (loading) return <div className="admin-loading"><span className="spinner" /> Loading platform settings...</div>;
  if (!settings) return null;

  const update = (k, v) => setSettings((s) => ({ ...s, [k]: v }));
  const signupsAllowed = settings.allow_signups ?? settings.registrations_open ?? true;

  return (
    <div className="admin-panel-content" data-testid="admin-settings-panel">
      <div className="admin-settings-section">
        <div className="admin-settings-title">Platform Defaults &amp; Credit Allowances</div>
        <div className="admin-form-grid">
          <div className="form-group">
            <label className="form-label">Default plan for new users</label>
            <select
              className="admin-select"
              value={settings.default_plan || 'starter'}
              onChange={(e) => update('default_plan', e.target.value)}
            >
              {PLANS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Starter / Free signup credits</label>
            <input
              type="number"
              className="form-input admin-search"
              style={{ paddingLeft: '12px' }}
              value={settings.free_credits ?? 150}
              onChange={(e) => update('free_credits', parseInt(e.target.value, 10) || 0)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Artist / Creator tier benchmark credits</label>
            <input
              type="number"
              className="form-input admin-search"
              style={{ paddingLeft: '12px' }}
              value={settings.creator_credits ?? 600}
              onChange={(e) => update('creator_credits', parseInt(e.target.value, 10) || 0)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Label / Pro tier benchmark credits</label>
            <input
              type="number"
              className="form-input admin-search"
              style={{ paddingLeft: '12px' }}
              value={settings.pro_credits ?? 2500}
              onChange={(e) => update('pro_credits', parseInt(e.target.value, 10) || 0)}
            />
          </div>
        </div>
      </div>

      <div className="admin-settings-section">
        <div className="admin-settings-title">Global Announcement Banner</div>
        <div className="form-group">
          <label className="form-label">Public site announcement text (leave blank to hide)</label>
          <input
            type="text"
            className="form-input admin-search"
            style={{ paddingLeft: '12px' }}
            placeholder="e.g. TuneMavens 24-Bit Lossless Mastering & DJ Mix Clearances now live!"
            value={settings.announcement_banner || ''}
            onChange={(e) => update('announcement_banner', e.target.value)}
          />
        </div>
      </div>

      <div className="admin-settings-section">
        <div className="admin-settings-title">Studio Tool Credit Costs</div>
        <div className="admin-form-grid">
          {[
            { key: 'brandkit_cost', label: 'Artist Brand Kit AI' },
            { key: 'musicbio_cost', label: 'EPK & One-Sheet Bio AI' },
            { key: 'syncpitch_cost', label: 'SyncMavens Pitch AI' },
            { key: 'bizpitch_cost', label: 'Tour & Label Deck AI' },
          ].map(({ key, label }) => (
            <div key={key} className="form-group">
              <label className="form-label">{label} (credits)</label>
              <input
                type="number"
                className="form-input admin-search"
                style={{ paddingLeft: '12px' }}
                value={settings[key] ?? 0}
                onChange={(e) => update(key, parseInt(e.target.value, 10) || 0)}
                min={0}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="admin-settings-section">
        <div className="admin-settings-title">Hero Content Overrides</div>
        <div className="admin-form-grid">
          <div className="form-group">
            <label className="form-label">Override Portal Scope</label>
            <select
              className="admin-select"
              value={selectedHeroScope}
              onChange={(e) => setSelectedHeroScope(e.target.value)}
            >
              {HERO_OVERRIDE_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <button type="button" className="admin-btn-secondary" onClick={addHeroOverrideSlide}>
              + Add Override Slide
            </button>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setHeroScopeData({ slides: [], heroImages: [], heroFallbacks: [] })}
              disabled={!getHeroOverrides()[selectedHeroScope]}
            >
              Clear Scope
            </button>
          </div>
        </div>

        {getHeroScopeData().slides.map((slide, index) => (
          <div key={index} style={{ padding: 14, marginTop: 12, background: 'rgba(0,0,0,0.25)', border: '1px solid var(--b1)', borderRadius: '3px' }}>
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Badge</label>
                <input
                  className="form-input admin-search"
                  style={{ paddingLeft: '12px' }}
                  value={slide.badge || ''}
                  onChange={(e) => updateHeroOverrideSlide(index, 'badge', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Accent Color</label>
                <input
                  className="form-input admin-search"
                  style={{ paddingLeft: '12px' }}
                  value={slide.dot || ''}
                  onChange={(e) => updateHeroOverrideSlide(index, 'dot', e.target.value)}
                  placeholder="#c084fc"
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Headline</label>
                <input
                  className="form-input admin-search"
                  style={{ paddingLeft: '12px' }}
                  value={slide.h || ''}
                  onChange={(e) => updateHeroOverrideSlide(index, 'h', e.target.value)}
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Subheadline</label>
                <input
                  className="form-input admin-search"
                  style={{ paddingLeft: '12px' }}
                  value={slide.s || ''}
                  onChange={(e) => updateHeroOverrideSlide(index, 's', e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ marginTop: 10 }}
              onClick={() => removeHeroOverrideSlide(index)}
            >
              Remove Slide
            </button>
          </div>
        ))}

        <div style={{ marginTop: 14 }}>
          <button
            type="button"
            className="admin-btn-text"
            onClick={() => setShowRawHeroJson((v) => !v)}
          >
            {showRawHeroJson ? 'Hide advanced JSON editor' : 'Show advanced JSON editor'}
          </button>
        </div>

        {showRawHeroJson && (
          <div style={{ marginTop: 12 }}>
            <textarea
              className="admin-textarea"
              rows={8}
              value={heroOverrideJson}
              onChange={(e) => updateHeroOverridesJson(e.target.value)}
            />
            {heroJsonError && <div style={{ color: '#ef4444', fontSize: 12, marginTop: 6 }}>{heroJsonError}</div>}
          </div>
        )}
      </div>

      <div className="admin-settings-section">
        <div className="admin-settings-title">Access &amp; Maintenance Controls</div>
        <div className="admin-toggle-row">
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Maintenance Mode</div>
            <div className="admin-muted" style={{ fontSize: 12 }}>
              Displays maintenance notice to non-admin accounts while operations complete
            </div>
          </div>
          <button
            type="button"
            aria-label="Toggle Maintenance Mode"
            className={`admin-toggle-switch ${settings.maintenance_mode ? 'on' : ''}`}
            onClick={() => update('maintenance_mode', !settings.maintenance_mode)}
          />
        </div>
        <div className="admin-toggle-row">
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Allow New Signups</div>
            <div className="admin-muted" style={{ fontSize: 12 }}>
              Enable public artist, DJ, producer, and label account registrations
            </div>
          </div>
          <button
            type="button"
            aria-label="Toggle Allow Signups"
            className={`admin-toggle-switch ${signupsAllowed ? 'on' : ''}`}
            onClick={() => {
              update('allow_signups', !signupsAllowed);
              update('registrations_open', !signupsAllowed);
            }}
          />
        </div>
      </div>

      <button type="button" className="admin-btn-primary" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save Platform Settings'}
      </button>
    </div>
  );
}

// ── Main AdminPanel (7 Modules) ────────────────────────────────────
function AdminPanel({ user, onBack, addToast, initialTab = 'users', embedded = true, hideSidebar = false }) {
  const [tab, setTab] = useState(initialTab || 'users');
  const isSystemAdmin = Boolean(
    user?.is_admin === true ||
    ['super_admin', 'admin'].includes((user?.admin_role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((user?.role || '').toLowerCase()) ||
    ['super_admin', 'admin'].includes((user?.original_role || '').toLowerCase()) ||
    (Array.isArray(user?.roles) && user.roles.some((r) => ['super_admin', 'admin'].includes(String(r).toLowerCase())))
  );
  const adminRole = user?.admin_role || (user?.is_admin || user?.role === 'admin' ? 'super_admin' : '');

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  if (!isSystemAdmin) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }} data-testid="admin-access-denied">
        <h2 style={{ color: '#f8fafc', marginBottom: 8 }}>System Admin Access Required</h2>
        <p style={{ fontSize: 13 }}>Only System Administrators (super_admin / admin) can access this console.</p>
        {onBack && (
          <button type="button" className="admin-btn-primary" style={{ marginTop: 16 }} onClick={onBack}>
            Back to Dashboard
          </button>
        )}
      </div>
    );
  }

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'cms', label: 'CMS Manager', icon: FileText },
    { id: 'seo', label: 'SEO Manager', icon: TrendingUp },
    { id: 'sentinel', label: 'Sentinel QA', icon: Activity },
    { id: 'bugs', label: 'Bug Reports', icon: Bug },
    { id: 'careers', label: 'Careers & Hiring', icon: Briefcase },
    { id: 'audit', label: 'Audit Log', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className={`admin-layout ${embedded ? 'admin-layout-embedded' : ''}`} data-testid="tunemavens-admin-console">
      {/* Admin Module Sidebar */}
      {!hideSidebar && (
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo" style={{ display: 'flex', alignItems: 'center' }}>
            <img src={TUNEMAVENS_LOGO} alt="TuneMavens" style={{ height: '30px', objectFit: 'contain' }} />
          </div>
          <div className="admin-sidebar-sub">Admin Console</div>
        </div>

        <div className="admin-sidebar-user">
          <div className="admin-avatar-sm">{getUserInitials(user)}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {getUserDisplayName(user)}
            </div>
            <Badge color={adminRole}>{ADMIN_ROLES[adminRole]?.label || 'Admin'}</Badge>
          </div>
        </div>

        <nav className="admin-nav">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              data-testid={`admin-tab-${id}`}
              className={`admin-nav-item ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {onBack && (
          <button type="button" className="admin-nav-item back-btn" onClick={onBack}>
            <ChevronLeft size={16} /> <span>Back to Dashboard</span>
          </button>
        )}
      </aside>
      )}

      {/* Admin Content */}
      <main className="admin-main">
        <header className="admin-header">
          <h1 className="admin-title">{tabs.find((t) => t.id === tab)?.label}</h1>
        </header>

        <div className="admin-body">
          {tab === 'users' && <UsersPanel addToast={addToast} adminRole={adminRole} />}
          {tab === 'analytics' && <AnalyticsPanel addToast={addToast} />}
          {tab === 'cms' && <CMSEditor addToast={addToast} />}
          {tab === 'seo' && <AdminSEOPanel addToast={addToast} />}
          {tab === 'sentinel' && <SentinelPanel addToast={addToast} />}
          {tab === 'bugs' && <AdminBugReportsPanel addToast={addToast} />}
          {tab === 'careers' && <AdminCareersPanel addToast={addToast} />}
          {tab === 'audit' && <AuditPanel addToast={addToast} />}
          {tab === 'settings' && <AdminSettingsPanel addToast={addToast} />}
        </div>
      </main>
    </div>
  );
}

export default AdminPanel;
