import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, CircleHelp, Clock3,
  ExternalLink, LayoutDashboard, MapPin, MoreHorizontal, Plus, Search, Sparkles,
  Target, Trash2, TrendingUp, X, Pencil,
} from 'lucide-react';
import { api } from './lib/api.js';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract'];
const today = new Date().toISOString().slice(0, 10);

const emptyForm = {
  company: '', role: '', location: '', jobType: 'Full-time', status: 'Applied',
  appliedDate: today, jobUrl: '', notes: '',
};

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function getInitials(value = '') {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'CO';
}

function StatusBadge({ status }) {
  const className = status.toLowerCase();
  return <span className={`status-badge ${className}`}><span className="status-dot" />{status}</span>;
}

function ApplicationModal({ application, onClose, onSave, saving }) {
  const [form, setForm] = useState(application ? {
    ...application,
    appliedDate: application.appliedDate ? new Date(application.appliedDate).toISOString().slice(0, 10) : today,
  } : emptyForm);
  const [formError, setFormError] = useState('');

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setFormError('');
    if (form.company.trim().length < 2 || form.role.trim().length < 2) {
      setFormError('Company and job title must each contain at least 2 characters.');
      return;
    }
    if (form.jobUrl && !/^https?:\/\//i.test(form.jobUrl.trim())) {
      setFormError('Enter a job link beginning with http:// or https://.');
      return;
    }
    try {
      await onSave({
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim() || 'Not specified',
        jobType: form.jobType,
        status: form.status,
        appliedDate: form.appliedDate,
        jobUrl: form.jobUrl.trim(),
        notes: form.notes.trim(),
      });
    } catch (error) {
      setFormError(error.message);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div>
            <span className="eyebrow">YOUR CAREER PIPELINE</span>
            <h2 id="modal-title">{application ? 'Edit application' : 'Add an application'}</h2>
            <p>Keep the details together. Future-you will appreciate it.</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <form onSubmit={submit} className="application-form">
          <div className="form-grid">
            <label className="field">
              <span>Company <b>*</b></span>
              <input name="company" value={form.company} onChange={updateField} placeholder="e.g. Frigga Cloud" minLength="2" maxLength="80" required autoFocus />
            </label>
            <label className="field">
              <span>Job title <b>*</b></span>
              <input name="role" value={form.role} onChange={updateField} placeholder="e.g. Software Developer Intern" minLength="2" maxLength="100" required />
            </label>
            <label className="field">
              <span>Location</span>
              <input name="location" value={form.location || ''} onChange={updateField} placeholder="e.g. Remote / Hyderabad" maxLength="100" />
            </label>
            <label className="field">
              <span>Work type</span>
              <select name="jobType" value={form.jobType} onChange={updateField}>{JOB_TYPES.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="field">
              <span>Status</span>
              <select name="status" value={form.status} onChange={updateField}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select>
            </label>
            <label className="field">
              <span>Date applied</span>
              <input type="date" name="appliedDate" value={form.appliedDate || today} onChange={updateField} required />
            </label>
            <label className="field full-width">
              <span>Job posting URL</span>
              <input type="url" name="jobUrl" value={form.jobUrl || ''} onChange={updateField} placeholder="https://company.com/careers/role" maxLength="500" />
            </label>
            <label className="field full-width">
              <span>Notes</span>
              <textarea name="notes" value={form.notes || ''} onChange={updateField} placeholder="Recruiter details, interview notes, next steps..." maxLength="2000" rows="3" />
            </label>
          </div>
          {formError && <div className="form-error" role="alert">{formError}</div>}
          <div className="modal-actions">
            <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="button primary" disabled={saving}>{saving ? 'Saving...' : application ? 'Save changes' : 'Add application'}<Check size={16} /></button>
          </div>
        </form>
      </section>
    </div>
  );
}

function EmptyState({ onAdd, filtered }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><BriefcaseBusiness size={25} /></div>
      <h3>{filtered ? 'No matching applications' : 'Your next opportunity starts here'}</h3>
      <p>{filtered ? 'Try another search or change the status filter.' : 'Add the roles you apply for and keep your search organized in one place.'}</p>
      {!filtered && <button className="button primary" onClick={onAdd}><Plus size={16} /> Add your first application</button>}
    </div>
  );
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [menuFor, setMenuFor] = useState(null);

  async function loadApplications() {
    setLoading(true);
    setLoadError('');
    try {
      const result = await api.getApplications();
      setApplications(result.applications || []);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadApplications(); }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredApplications = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications.filter((item) => {
      const matchesStatus = activeStatus === 'All' || item.status === activeStatus;
      const matchesSearch = !term || [item.company, item.role, item.location].some((value) => value?.toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [applications, activeStatus, search]);

  const counts = useMemo(() => ({
    total: applications.length,
    applied: applications.filter((item) => item.status === 'Applied').length,
    interview: applications.filter((item) => item.status === 'Interview').length,
    offers: applications.filter((item) => item.status === 'Offer').length,
    rejected: applications.filter((item) => item.status === 'Rejected').length,
  }), [applications]);

  async function saveApplication(data) {
    setSaving(true);
    try {
      if (editing) {
        const result = await api.updateApplication(editing._id, data);
        setApplications((current) => current.map((item) => item._id === editing._id ? result.application : item));
        setToast('Application updated');
      } else {
        const result = await api.createApplication(data);
        setApplications((current) => [result.application, ...current]);
        setToast('Application added');
      }
      setModalOpen(false);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(application, status) {
    try {
      const result = await api.updateApplication(application._id, { status });
      setApplications((current) => current.map((item) => item._id === application._id ? result.application : item));
      setToast(`Status changed to ${status}`);
    } catch (error) {
      setToast(error.message);
    }
  }

  async function removeApplication(application) {
    const confirmed = window.confirm(`Delete the application for ${application.role} at ${application.company}? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await api.deleteApplication(application._id);
      setApplications((current) => current.filter((item) => item._id !== application._id));
      setMenuFor(null);
      setToast('Application deleted');
    } catch (error) {
      setToast(error.message);
    }
  }

  function openNew() { setEditing(null); setModalOpen(true); }
  function openEdit(application) { setEditing(application); setMenuFor(null); setModalOpen(true); }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#dashboard" aria-label="CareerTrack home">
          <span className="brand-mark"><TrendingUp size={20} strokeWidth={2.5} /></span>
          <span>career<span className="brand-light">track</span><i>.</i></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a href="#dashboard" className="nav-item active"><LayoutDashboard size={18} />Overview</a>
          <a href="#applications" className="nav-item"><BriefcaseBusiness size={18} />Applications<span className="nav-count">{counts.total}</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="tip-card">
            <div className="tip-icon"><Sparkles size={17} /></div>
            <strong>Stay in motion</strong>
            <p>Small, consistent steps make a strong job search.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">SS</div>
            <div className="profile-copy"><strong>Your workspace</strong><span>Personal tracker</span></div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-right"><span className="date-label"><CalendarDays size={15} />{new Intl.DateTimeFormat('en', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}</span><div className="top-avatar">SS</div></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow welcome-eyebrow"><span className="live-dot" />YOUR JOB SEARCH, IN FOCUS</div>
              <h1>Good things take <span>momentum.</span></h1>
              <p className="subtitle">A clear view of every opportunity you're working toward.</p>
            </div>
            <button className="button primary add-top" onClick={openNew}><Plus size={17} /> Add application</button>
          </section>

          <section className="metrics-grid" aria-label="Application summary">
            <article className="metric-card total-card"><div className="metric-top"><span className="metric-label">Total applications</span><span className="metric-icon indigo"><BriefcaseBusiness size={17} /></span></div><div className="metric-value">{counts.total}<span className="metric-unit"> roles tracked</span></div><div className="metric-foot"><span className="metric-note"><Target size={14} /> Your search at a glance</span></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-label">In progress</span><span className="metric-icon blue"><Clock3 size={17} /></span></div><div className="metric-value">{counts.applied + counts.interview}</div><div className="metric-foot"><span className="tiny-dot blue-dot" />{counts.applied} applied <span className="foot-divider">·</span> {counts.interview} interviewing</div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-label">Interviews</span><span className="metric-icon amber"><CalendarDays size={17} /></span></div><div className="metric-value">{counts.interview}</div><div className="metric-foot"><span className="metric-note">Keep preparing and following up</span></div></article>
            <article className="metric-card"><div className="metric-top"><span className="metric-label">Offers received</span><span className="metric-icon green"><Sparkles size={17} /></span></div><div className="metric-value">{counts.offers}</div><div className="metric-foot"><span className="metric-note">Every step counts</span></div></article>
          </section>

          <section className="progress-panel">
            <div className="progress-copy"><div className="progress-symbol"><TrendingUp size={18} /></div><div><strong>Your search is moving forward</strong><span>{counts.total === 0 ? 'Add your first application to start building your pipeline.' : `${counts.interview} interview${counts.interview === 1 ? '' : 's'} and ${counts.offers} offer${counts.offers === 1 ? '' : 's'} in your pipeline.`}</span></div></div>
            <div className="progress-stats"><span><b>{counts.total ? Math.round((counts.interview + counts.offers) / counts.total * 100) : 0}%</b><small>advanced</small></span><div className="progress-track"><div className="progress-fill" style={{ width: `${counts.total ? Math.round((counts.interview + counts.offers) / counts.total * 100) : 0}%` }} /></div></div>
          </section>

          <section className="applications-section" id="applications">
            <div className="section-heading"><div><div className="section-title-line"><h2>Applications</h2><span className="count-pill">{filteredApplications.length}</span></div><p>Manage your opportunities from one place.</p></div><button className="button outline-button" onClick={openNew}><Plus size={16} /> New application</button></div>
            <div className="toolbar">
              <div className="filter-tabs" role="tablist" aria-label="Filter by status">
                {['All', ...STATUSES].map((status) => <button key={status} type="button" role="tab" aria-selected={activeStatus === status} className={`filter-tab ${activeStatus === status ? 'selected' : ''}`} onClick={() => setActiveStatus(status)}>{status}<span>{status === 'All' ? counts.total : status === 'Offer' ? counts.offers : counts[status.toLowerCase()]}</span></button>)}
              </div>
              <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role" aria-label="Search company or role" />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={14} /></button>}</label>
            </div>

            <div className="table-card">
              <div className="table-header"><span>COMPANY / ROLE</span><span>TYPE</span><span>DATE APPLIED</span><span>STATUS</span><span className="actions-heading"> </span></div>
              {loading ? <div className="loading-state"><span className="spinner" />Loading your applications...</div> : loadError ? <div className="error-state"><div className="error-icon"><CircleHelp size={21} /></div><strong>We couldn't load your applications</strong><p>{loadError}</p><button className="button secondary" onClick={loadApplications}>Try again</button><small>Make sure MongoDB and the Express server are running.</small></div> : filteredApplications.length === 0 ? <EmptyState onAdd={openNew} filtered={Boolean(search || activeStatus !== 'All')} /> : (
                <div className="table-body">
                  {filteredApplications.map((application) => (
                    <article className="application-row" key={application._id}>
                      <div className="company-cell"><div className="company-logo">{getInitials(application.company)}</div><div className="company-info"><strong>{application.company}</strong><span>{application.role}</span><small><MapPin size={12} />{application.location || 'Not specified'}</small></div></div>
                      <div className="type-cell"><span className="type-label">{application.jobType}</span></div>
                      <div className="date-cell">{formatDate(application.appliedDate)}</div>
                      <div className="status-cell"><select className={`status-select ${application.status.toLowerCase()}`} value={application.status} onChange={(event) => changeStatus(application, event.target.value)} aria-label={`Change status for ${application.company}`}><option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option></select></div>
                      <div className="row-actions"><button className="icon-button row-menu-button" onClick={() => setMenuFor(menuFor === application._id ? null : application._id)} aria-label={`Actions for ${application.company}`}><MoreHorizontal size={19} /></button>{menuFor === application._id && <div className="action-menu"><button onClick={() => openEdit(application)}><Pencil size={14} />Edit details</button>{application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open job post</a>}<button className="danger-action" onClick={() => removeApplication(application)}><Trash2 size={14} />Delete</button></div>}</div>
                    </article>
                  ))}
                </div>
              )}
              <div className="table-footer"><span>Showing <b>{filteredApplications.length}</b> of <b>{applications.length}</b> applications</span><span className="secure-label"><span />Synced with your database</span></div>
            </div>
          </section>
          <footer className="page-footer"><span>Made for the next chapter.</span><span>CareerTrack <b>·</b> Keep going <ArrowUpRight size={13} /></span></footer>
        </div>
      </main>

      {modalOpen && <ApplicationModal application={editing} onClose={() => { setModalOpen(false); setEditing(null); }} onSave={saveApplication} saving={saving} />}
      {toast && <div className="toast" role="status"><Check size={16} />{toast}</div>}
    </div>
  );
}
