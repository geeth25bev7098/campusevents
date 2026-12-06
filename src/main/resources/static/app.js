/* ==========================================================================
   VIT AP Campus Events Portal — Frontend Application Logic
   Backed by Spring Boot REST APIs + MySQL 8.0 (Spring Data JPA)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'campusevents_vitap_v1';
  const SESSION_KEY = 'campusevents_session_v1';

  const CATEGORIES = [
    'Tech & Innovation',
    'Arts & Culture',
    'Academic',
    'Career',
    'Sports',
    'Workshop',
    'Community'
  ];

  /* ------------------------------------------------------------------------
     Seed Data (matches initial campus setup)
     ------------------------------------------------------------------------ */
  function createSeedState() {
    return {
      settings: {
        pageName: 'VIT AP',
        institutionName: 'VIT AP',
        customDomain: 'events.vitap.ac.in',
        tagline: 'Official Campus Events & Student Life Portal',
        announcement: 'Spring Semester Event Registrations are now open — reserve your seat early!'
      },
      users: [
        {
          id: 'usr-admin-1',
          name: 'Dr. Elena Vance',
          email: 'admin@vitap.ac.in',
          password: 'admin123',
          role: 'admin',
          studentId: 'STAFF-001',
          department: 'Office of Student Affairs',
          active: true,
          createdAt: '2026-11-01T09:00:00Z'
        },
        {
          id: 'usr-stu-1',
          name: 'Alex Chen',
          email: 'alex.chen@vitap.ac.in',
          password: 'student123',
          role: 'user',
          studentId: 'VITAP-2026-1042',
          department: 'Computer Science · Junior',
          active: true,
          createdAt: '2026-11-05T10:15:00Z'
        },
        {
          id: 'usr-stu-2',
          name: 'Maya Patel',
          email: 'maya.patel@vitap.ac.in',
          password: 'student123',
          role: 'user',
          studentId: 'VITAP-2026-1189',
          department: 'Architecture · Senior',
          active: true,
          createdAt: '2026-11-06T14:20:00Z'
        },
        {
          id: 'usr-stu-3',
          name: 'Jordan Brooks',
          email: 'jordan.brooks@vitap.ac.in',
          password: 'student123',
          role: 'user',
          studentId: 'VITAP-2026-0874',
          department: 'Economics · Sophomore',
          active: true,
          createdAt: '2026-11-08T11:45:00Z'
        },
        {
          id: 'usr-stu-4',
          name: 'Sofia Alvarez',
          email: 'sofia.alvarez@vitap.ac.in',
          password: 'student123',
          role: 'user',
          studentId: 'VITAP-2026-1320',
          department: 'Biomedical Engineering · Junior',
          active: true,
          createdAt: '2026-11-10T16:05:00Z'
        }
      ],
      events: [
        {
          id: 'evt-1',
          title: 'VIT AP Winter Hackathon 2026',
          category: 'Tech & Innovation',
          date: '2026-12-12',
          startTime: '09:00',
          endTime: '20:00',
          venue: 'Turing Innovation Hall, Atrium',
          organizer: 'ACM & Robotics Guild',
          capacity: 120,
          status: 'Open',
          featured: true,
          description: 'A full-day campus buildathon bringing together engineers, designers, and researchers to prototype civic and campus tools.',
          highlights: 'Mentorship hours, complimentary meals, hardware lab access, and $3,000 in student project grants.'
        },
        {
          id: 'evt-2',
          title: 'Annual Symphony & Chamber Gala',
          category: 'Arts & Culture',
          date: '2026-12-15',
          startTime: '19:00',
          endTime: '21:30',
          venue: 'Founders Auditorium',
          organizer: 'Conservatory of Music',
          capacity: 250,
          status: 'Open',
          featured: true,
          description: 'An evening showcase performed by the VIT AP Symphony Orchestra and student chamber ensembles in the main hall.',
          highlights: 'Doors open at 6:30 PM. Formal or smart-casual attire recommended. Student ID pass required at entry.'
        },
        {
          id: 'evt-3',
          title: 'AI & Ethics Symposium: Beyond 2026',
          category: 'Academic',
          date: '2026-12-18',
          startTime: '14:00',
          endTime: '17:00',
          venue: 'Meridian Lecture Hall 204',
          organizer: 'Department of Philosophy & CS',
          capacity: 80,
          status: 'Open',
          featured: false,
          description: 'Faculty keynote panels and open student Q&A examining trustworthy AI deployment, academic integrity, and public policy.',
          highlights: 'Includes afternoon coffee reception and digital reading packet for all registered attendees.'
        },
        {
          id: 'evt-4',
          title: 'Spring Internship & Career Expo',
          category: 'Career',
          date: '2027-01-14',
          startTime: '10:00',
          endTime: '16:00',
          venue: 'Student Union Grand Ballroom',
          organizer: 'Career Development Center',
          capacity: 300,
          status: 'Open',
          featured: true,
          description: 'Meet 45+ engineering, finance, healthcare, and design recruiters hiring for Summer 2027 internships and full-time roles.',
          highlights: 'On-site resume reviews and LinkedIn portrait booth available in Ballroom Mezzanine.'
        },
        {
          id: 'evt-5',
          title: 'Varsity Intramural Basketball Finals',
          category: 'Sports',
          date: '2026-12-20',
          startTime: '18:00',
          endTime: '21:00',
          venue: 'VIT AP Fieldhouse Arena',
          organizer: 'Campus Athletics Board',
          capacity: 180,
          status: 'Open',
          featured: false,
          description: 'Championship doubleheader featuring the top intramural men’s and women’s squads competing for the VIT AP Cup.',
          highlights: 'Half-time student shootout challenge and complimentary rally towels for the first 100 fans.'
        },
        {
          id: 'evt-6',
          title: 'Design Systems & Typography Workshop',
          category: 'Workshop',
          date: '2026-12-10',
          startTime: '15:30',
          endTime: '17:30',
          venue: 'Design Studio B-12',
          organizer: 'Visual Arts Collective',
          capacity: 30,
          status: 'Open',
          featured: false,
          description: 'Hands-on session exploring editorial grids, accessible color contrast, and component tokens for campus publications.',
          highlights: 'Limited to 30 seats. Bring your laptop; starter Figma & CSS token kits provided.'
        }
      ],
      registrations: [
        {
          id: 'reg-1',
          eventId: 'evt-1',
          userId: 'usr-stu-1',
          passCode: 'CRS-1042',
          registeredAt: '2026-12-01T11:20:00Z',
          checkedIn: true
        },
        {
          id: 'reg-2',
          eventId: 'evt-1',
          userId: 'usr-stu-2',
          passCode: 'CRS-1189',
          registeredAt: '2026-12-01T14:05:00Z',
          checkedIn: false
        },
        {
          id: 'reg-3',
          eventId: 'evt-1',
          userId: 'usr-stu-4',
          passCode: 'CRS-1320',
          registeredAt: '2026-12-02T09:40:00Z',
          checkedIn: false
        },
        {
          id: 'reg-4',
          eventId: 'evt-2',
          userId: 'usr-stu-2',
          passCode: 'CRS-2189',
          registeredAt: '2026-12-02T16:10:00Z',
          checkedIn: false
        },
        {
          id: 'reg-5',
          eventId: 'evt-2',
          userId: 'usr-stu-3',
          passCode: 'CRS-2874',
          registeredAt: '2026-12-03T10:30:00Z',
          checkedIn: false
        },
        {
          id: 'reg-6',
          eventId: 'evt-4',
          userId: 'usr-stu-1',
          passCode: 'CRS-4042',
          registeredAt: '2026-12-03T13:15:00Z',
          checkedIn: false
        },
        {
          id: 'reg-7',
          eventId: 'evt-6',
          userId: 'usr-stu-2',
          passCode: 'CRS-6189',
          registeredAt: '2026-12-03T17:45:00Z',
          checkedIn: true
        },
        {
          id: 'reg-8',
          eventId: 'evt-6',
          userId: 'usr-stu-3',
          passCode: 'CRS-6874',
          registeredAt: '2026-12-04T08:50:00Z',
          checkedIn: false
        }
      ]
    };
  }

  /* ------------------------------------------------------------------------
     Application State
     ------------------------------------------------------------------------ */
  const runtime = {
    db: createSeedState(),
    serverMode: true,
    databaseEngine: 'MySQL 8.0 (JPA)',
    googleClientId: '',
    totalEventCount: 0,
    openEventCount: 0,
    totalRegistrationCount: 0,
    lastSnapshot: '',
    sessionUserId: null,
    sessionId: null,
    activeSessions: [],
    syncInFlight: false,
    backendError: '',
    pendingCheckInCode: '',
    scannerStream: null,
    scannerRafId: 0,
    authMode: 'login',       // 'login' | 'signup'
    loginRoleChoice: 'user', // 'user' | 'admin'
    authError: '',
    // Navigation tabs
    userTab: 'events',       // 'events' | 'my-events' | 'calendar'
    adminTab: 'overview',    // 'overview' | 'events' | 'participants' | 'users' | 'settings'
    // Filters
    searchQuery: '',
    categoryFilter: 'All',
    availabilityFilter: 'All',
    sortBy: 'date-asc',
    adminEventSearch: '',
    selectedRosterEventId: 'evt-1',
    rosterSearch: '',
    userSearch: ''
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function generatePassCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `CRS-${num}`;
  }

  function formatDateParts(isoDate) {
    if (!isoDate) return { month: 'TBD', day: '--', full: 'TBD' };
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const month = dt.toLocaleDateString('en-US', { month: 'short' });
    const day = String(d || 1).padStart(2, '0');
    const full = dt.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    return { month, day, full };
  }

  function formatTimeRange(start, end) {
    const fmt = (hhmm) => {
      if (!hhmm || !hhmm.includes(':')) return hhmm || '';
      const [hRaw, m] = hhmm.split(':').map(Number);
      const suffix = hRaw >= 12 ? 'PM' : 'AM';
      const h = hRaw % 12 || 12;
      return `${h}:${String(m).padStart(2, '0')} ${suffix}`;
    };
    if (start && end) return `${fmt(start)} – ${fmt(end)}`;
    return fmt(start || end) || 'TBD';
  }

  function formatTimestamp(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ' · ' + d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function initials(name) {
    return String(name || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  }

  function showToast(message, isError = false) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const toast = document.createElement('div');
    toast.className = `toast${isError ? ' toast-error' : ''}`;
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function updateDocumentTitle() {
    const { pageName, customDomain } = runtime.db.settings;
    document.title = `${pageName} — ${customDomain}`;
  }

  /* ------------------------------------------------------------------------
     Spring Boot REST API Client & Real-Time Session Sync
     ------------------------------------------------------------------------ */
  function readTabSession() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.userId) return parsed;
    } catch (_) {
      return null;
    }
    return null;
  }

  function writeTabSession(userId, sessionId = null) {
    runtime.sessionUserId = userId;
    runtime.sessionId = sessionId;
    if (userId) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId, sessionId }));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  async function apiJson(url, options = {}) {
    const authHeaders = runtime.sessionId ? { 'X-Session-Id': runtime.sessionId } : {};
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...authHeaders, ...(options.headers || {}) },
      ...options
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = null;
    }
    if (!res.ok) {
      throw new Error(data?.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function applyBootstrapPayload(data) {
    if (!data) return false;
    const nextDb = {
      settings: data.settings,
      users: Array.isArray(data.users) ? data.users : [],
      events: Array.isArray(data.events) ? data.events : [],
      registrations: Array.isArray(data.registrations) ? data.registrations : []
    };
    const nextSessions = Array.isArray(data.activeSessions) ? data.activeSessions : [];
    const nextGoogleClientId = typeof data.googleClientId === 'string' ? data.googleClientId : '';
    const snapshot = JSON.stringify({
      nextDb,
      nextSessions,
      nextGoogleClientId,
      totalEventCount: data.totalEventCount,
      openEventCount: data.openEventCount,
      totalRegistrationCount: data.totalRegistrationCount
    });
    const changed = snapshot !== runtime.lastSnapshot;
    runtime.lastSnapshot = snapshot;
    runtime.db = nextDb;
    runtime.activeSessions = nextSessions;
    runtime.googleClientId = nextGoogleClientId;
    runtime.totalEventCount = typeof data.totalEventCount === 'number' ? data.totalEventCount : nextDb.events.length;
    runtime.openEventCount = typeof data.openEventCount === 'number' ? data.openEventCount : 0;
    runtime.totalRegistrationCount = typeof data.totalRegistrationCount === 'number' ? data.totalRegistrationCount : nextDb.registrations.length;
    if (data.databaseEngine) runtime.databaseEngine = data.databaseEngine;
    runtime.backendError = '';
    return changed;
  }

  async function refreshFromServer() {
    const qs = runtime.sessionId ? `?sessionId=${encodeURIComponent(runtime.sessionId)}` : '';
    const data = await apiJson(`/api/bootstrap${qs}`);
    if (runtime.sessionUserId && runtime.sessionId && data.sessionValid === false) {
      writeTabSession(null, null);
      closeModal();
      showToast('Your session was signed out.', true);
    }
    applyBootstrapPayload(data);
    return data;
  }

  async function loadInitialState() {
    const saved = readTabSession();
    if (saved) {
      runtime.sessionUserId = saved.userId;
      runtime.sessionId = saved.sessionId || null;
    }
    try {
      await refreshFromServer();
    } catch (err) {
      runtime.backendError = err.message || 'Unable to reach Spring Boot API.';
      showToast(runtime.backendError, true);
    }
  }

  async function clearServerSession() {
    const sid = runtime.sessionId;
    writeTabSession(null, null);
    if (sid) {
      try {
        await apiJson('/api/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ sessionId: sid })
        });
      } catch (_) {}
    }
  }

  function startRealtimeSync() {
    const runSync = async () => {
      if (runtime.syncInFlight) return;
      runtime.syncInFlight = true;
      try {
        const hadSession = Boolean(runtime.sessionUserId);
        const qs = runtime.sessionId ? `?sessionId=${encodeURIComponent(runtime.sessionId)}` : '';
        const data = await apiJson(`/api/bootstrap${qs}`);

        if (hadSession && runtime.sessionId && data.sessionValid === false) {
          writeTabSession(null, null);
          applyBootstrapPayload(data);
          closeModal();
          showToast('Your session was signed out.', true);
          render();
          return;
        }

        const changed = applyBootstrapPayload(data);
        if (changed && !document.getElementById('modal-root')?.classList.contains('open')) {
          render();
        }
      } catch (_) {
        // Retry quietly on next poll
      } finally {
        runtime.syncInFlight = false;
      }
    };

    setInterval(runSync, 2500);
  }

  function getCurrentUser() {
    if (!runtime.sessionUserId) return null;
    const found = runtime.db.users.find((u) => u.id === runtime.sessionUserId && u.active !== false);
    return found || null;
  }

  /* ------------------------------------------------------------------------
     Domain Queries
     ------------------------------------------------------------------------ */
  function getEventRegistrations(eventId) {
    return runtime.db.registrations.filter((r) => r.eventId === eventId);
  }

  function getUserRegistration(eventId, userId) {
    return runtime.db.registrations.find((r) => r.eventId === eventId && r.userId === userId) || null;
  }

  function getEventParticipantCount(eventId) {
    return getEventRegistrations(eventId).length;
  }

  function getEffectiveStatus(evt) {
    if (evt.status === 'Cancelled') return 'Cancelled';
    if (evt.status === 'Closed') return 'Closed';
    const count = getEventParticipantCount(evt.id);
    if (count >= Number(evt.capacity || 0)) return 'Full';
    return 'Open';
  }

  function statusBadgeHtml(status, isRegistered = false) {
    if (isRegistered) {
      return '<span class="badge badge-open">Registered</span>';
    }
    if (status === 'Open') return '<span class="badge badge-open">Open</span>';
    if (status === 'Full') return '<span class="badge badge-warn">Full</span>';
    if (status === 'Closed') return '<span class="badge badge-subtle">Closed</span>';
    return '<span class="badge badge-danger">Cancelled</span>';
  }

  /* ------------------------------------------------------------------------
     Modal Management
     ------------------------------------------------------------------------ */
  function openModal(title, bodyHtml, footerHtml = '') {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal-header">
          <h2>${escapeHtml(title)}</h2>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
  }

  function stopCameraScanner() {
    if (runtime.scannerRafId) {
      cancelAnimationFrame(runtime.scannerRafId);
      runtime.scannerRafId = 0;
    }
    if (runtime.scannerStream) {
      runtime.scannerStream.getTracks().forEach((t) => t.stop());
      runtime.scannerStream = null;
    }
  }

  function closeModal() {
    stopCameraScanner();
    const root = document.getElementById('modal-root');
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  /* ------------------------------------------------------------------------
     Mutations (backed by Spring Boot REST API + SQL database)
     ------------------------------------------------------------------------ */
  async function handleRegisterEvent(eventId) {
    const user = getCurrentUser();
    if (!user) return;
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!evt) return;

    try {
      await apiJson(`/api/events/${encodeURIComponent(eventId)}/register`, {
        method: 'POST',
        body: JSON.stringify({ userId: user.id, checkedIn: false, adminOverride: false })
      });
      await refreshFromServer();
      showToast(`Registered for "${evt.title}"!`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleCancelRegistration(eventId) {
    const user = getCurrentUser();
    if (!user) return;
    const evt = runtime.db.events.find((e) => e.id === eventId);
    try {
      await apiJson(`/api/events/${encodeURIComponent(eventId)}/register/${encodeURIComponent(user.id)}`, {
        method: 'DELETE'
      });
      await refreshFromServer();
      showToast(`Registration cancelled${evt ? ` for "${evt.title}"` : ''}.`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleDeleteEvent(eventId) {
    const evt = runtime.db.events.find((e) => e.id === eventId);
    try {
      await apiJson(`/api/events/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
      await refreshFromServer();
      if (runtime.selectedRosterEventId === eventId) {
        runtime.selectedRosterEventId = runtime.db.events[0]?.id || null;
      }
      closeModal();
      showToast(`Deleted "${evt?.title || 'event'}".`);
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleToggleCheckIn(regId) {
    try {
      const updated = await apiJson(`/api/registrations/${encodeURIComponent(regId)}/checkin`, {
        method: 'PATCH'
      });
      await refreshFromServer();
      showToast(updated.checkedIn ? 'Participant marked as checked in.' : 'Check-in reverted to pending.');
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function handleRemoveRegistration(regId) {
    try {
      await apiJson(`/api/registrations/${encodeURIComponent(regId)}`, { method: 'DELETE' });
      await refreshFromServer();
      showToast('Participant removed from roster.');
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function exportRosterCsv(eventId) {
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!evt) return;
    const regs = getEventRegistrations(eventId);
    const rows = [
      ['Event', 'Pass Code', 'Name', 'Email', 'Student ID', 'Department', 'Registered At', 'Checked In']
    ];
    regs.forEach((r) => {
      const u = runtime.db.users.find((usr) => usr.id === r.userId);
      rows.push([
        evt.title,
        r.passCode,
        u?.name || 'Unknown',
        u?.email || '',
        u?.studentId || '',
        u?.department || '',
        r.registeredAt,
        r.checkedIn ? 'Yes' : 'No'
      ]);
    });
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = evt.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.download = `${slug || 'event'}-participants.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${regs.length} participant(s) to CSV.`);
  }

  /* ------------------------------------------------------------------------
     Modals: Event Details, Pass, Add/Edit Event, Delete Confirm, Add Participant, Add User
     ------------------------------------------------------------------------ */
  function openEventDetailModal(eventId) {
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!evt) return;
    const user = getCurrentUser();
    const count = getEventParticipantCount(evt.id);
    const pct = Math.min(100, Math.round((count / Math.max(1, evt.capacity)) * 100));
    const reg = user ? getUserRegistration(evt.id, user.id) : null;
    const status = getEffectiveStatus(evt);
    const dateInfo = formatDateParts(evt.date);

    const bodyHtml = `
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
        <span class="badge badge-navy">${escapeHtml(evt.category)}</span>
        ${statusBadgeHtml(status, Boolean(reg))}
        ${evt.featured ? '<span class="badge badge-cream">Featured</span>' : ''}
      </div>
      <h3 style="font-family:var(--font-display); font-size:1.5rem; margin:0 0 10px;">${escapeHtml(evt.title)}</h3>
      <p style="margin:0 0 18px; color:var(--navy-muted);">${escapeHtml(evt.description)}</p>

      <div class="panel" style="padding:16px; margin-bottom:16px; background:var(--cream);">
        <div class="form-grid-2" style="gap:10px; font-size:0.88rem;">
          <div><strong>Date:</strong> ${escapeHtml(dateInfo.full)}</div>
          <div><strong>Time:</strong> ${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}</div>
          <div><strong>Venue:</strong> ${escapeHtml(evt.venue)}</div>
          <div><strong>Organizer:</strong> ${escapeHtml(evt.organizer)}</div>
        </div>
      </div>

      ${evt.highlights ? `
        <div style="margin-bottom:16px;">
          <strong style="font-size:0.86rem; display:block; margin-bottom:4px;">Event Highlights & Notes</strong>
          <p style="margin:0; font-size:0.88rem; color:var(--navy-muted);">${escapeHtml(evt.highlights)}</p>
        </div>
      ` : ''}

      <div class="capacity-wrap">
        <div class="capacity-row">
          <span>Participants Registered: <strong>${count} / ${evt.capacity}</strong></span>
          <span>${Math.max(0, evt.capacity - count)} spot(s) remaining (${pct}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;

    let footerHtml = `<button type="button" class="btn btn-outline" data-action="close-modal">Close</button>`;
    if (user && user.role === 'user') {
      if (reg) {
        footerHtml = `
          <button type="button" class="btn btn-outline" data-action="open-pass" data-event-id="${escapeHtml(evt.id)}">Show QR Code</button>
          <button type="button" class="btn btn-danger" data-action="cancel-registration" data-event-id="${escapeHtml(evt.id)}">Cancel Registration</button>
        `;
      } else {
        footerHtml = `
          <button type="button" class="btn btn-outline" data-action="close-modal">Close</button>
          <button type="button" class="btn btn-primary" data-action="register-event" data-event-id="${escapeHtml(evt.id)}" ${status !== 'Open' ? 'disabled' : ''}>
            ${status === 'Open' ? 'Register Now' : `Registration ${status}`}
          </button>
        `;
      }
    }

    openModal('Event Details', bodyHtml, footerHtml);
  }

  function buildQrPayload(evt, reg) {
    const { customDomain } = runtime.db.settings;
    const base = window.location.protocol.startsWith('http')
      ? window.location.origin
      : `https://${customDomain}`;
    const urlPayload = `${base}/checkin?code=${reg.passCode}`;
    if (urlPayload.length <= 106) return urlPayload;
    return `VITAP:${reg.passCode}`;
  }

  function playScanChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch (_) {}
  }

  async function processPendingCheckIn() {
    const code = runtime.pendingCheckInCode;
    if (!code) return;
    const user = getCurrentUser();
    if (!user) return;

    runtime.pendingCheckInCode = '';
    if (user.role !== 'admin') {
      showToast('Admin sign-in is required to mark QR attendance.', true);
      return;
    }

    try {
      const res = await apiJson('/api/registrations/checkin-by-code', {
        method: 'POST',
        body: JSON.stringify({ code })
      });
      await refreshFromServer();
      runtime.adminTab = 'participants';
      if (res.registration?.eventId) {
        runtime.selectedRosterEventId = res.registration.eventId;
      }
      playScanChime();
      showToast(
        res.alreadyCheckedIn
          ? `${res.userName} (${res.studentId}) is already marked Present for ${res.eventTitle}.`
          : `Marked Present: ${res.userName} (${res.studentId}) — ${res.eventTitle}!`
      );
      render();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function openCameraScannerModal(eventId = null) {
    const evt = eventId ? runtime.db.events.find((e) => e.id === eventId) : null;
    const scopeLabel = evt ? `Scanning for: ${evt.title}` : 'Scanning across all campus events';

    openModal('Live QR Check-In Scanner', `
      <p style="margin:0 0 12px; font-size:0.88rem; color:var(--navy-muted);">${escapeHtml(scopeLabel)}</p>
      <div class="qr-scanner-frame">
        <video id="qr-video" class="qr-scanner-video" autoplay playsinline muted></video>
        <div class="qr-scanner-reticle"></div>
      </div>
      <div id="qr-scan-status" class="qr-scan-status">Starting camera...</div>
      <form id="scanner-manual-form" class="qr-checkin-bar" style="justify-content:center;" data-event-id="${escapeHtml(eventId || '')}">
        <input class="input" name="code" required placeholder="Or enter code manually (VITAP-1042)" />
        <button type="submit" class="btn btn-primary btn-sm">Mark Present</button>
      </form>
    `, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Done Scanning</button>
    `);

    startLiveCameraScan(eventId);
  }

  async function startLiveCameraScan(eventId) {
    const video = document.getElementById('qr-video');
    const statusEl = document.getElementById('qr-scan-status');
    if (!video || !statusEl) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.className = 'qr-scan-status error';
      statusEl.textContent = 'Camera access requires HTTPS or localhost. Use manual code entry below.';
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      if (!document.getElementById('qr-video')) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      runtime.scannerStream = stream;
      video.srcObject = stream;
      await video.play();
      statusEl.className = 'qr-scan-status';
      statusEl.textContent = 'Point camera at student Event QR Code — attendance marks automatically.';
    } catch (err) {
      statusEl.className = 'qr-scan-status error';
      statusEl.textContent = 'Camera permission denied or unavailable. Enter the ticket code below.';
      return;
    }

    const detector = ('BarcodeDetector' in window)
      ? new window.BarcodeDetector({ formats: ['qr_code'] })
      : null;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    let lastCode = '';
    let lastTime = 0;
    let busy = false;
    let lastFrameAt = 0;

    const handleDetected = async (rawValue) => {
      const now = Date.now();
      if (busy || !rawValue) return;
      if (rawValue === lastCode && now - lastTime < 2500) return;

      busy = true;
      lastCode = rawValue;
      lastTime = now;

      try {
        const endpoint = eventId
          ? `/api/events/${encodeURIComponent(eventId)}/checkin-by-code`
          : '/api/registrations/checkin-by-code';
        const res = await apiJson(endpoint, {
          method: 'POST',
          body: JSON.stringify({ code: rawValue })
        });
        playScanChime();
        statusEl.className = 'qr-scan-status success';
        statusEl.textContent = res.alreadyCheckedIn
          ? `Already Checked In: ${res.userName} (${res.studentId}) — ${res.eventTitle}`
          : `Marked Present: ${res.userName} (${res.studentId}) — ${res.eventTitle}`;
        await refreshFromServer();
        showToast(statusEl.textContent);
      } catch (err) {
        statusEl.className = 'qr-scan-status error';
        statusEl.textContent = err.message;
      } finally {
        busy = false;
      }
    };

    const tick = async (ts) => {
      if (!runtime.scannerStream || !document.getElementById('qr-video')) return;
      if (ts - lastFrameAt >= 160 && video.readyState >= 2 && !busy) {
        lastFrameAt = ts;
        try {
          if (detector) {
            const barcodes = await detector.detect(video);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              await handleDetected(barcodes[0].rawValue);
            }
          } else if (typeof window.jsQR === 'function' && video.videoWidth > 0) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = window.jsQR(imgData.data, imgData.width, imgData.height);
            if (found && found.data) {
              await handleDetected(found.data);
            }
          }
        } catch (_) {}
      }
      runtime.scannerRafId = requestAnimationFrame(tick);
    };

    runtime.scannerRafId = requestAnimationFrame(tick);
  }

  function openPassModal(eventId) {
    const user = getCurrentUser();
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!user || !evt) return;
    const reg = getUserRegistration(eventId, user.id);
    if (!reg) return;
    const { pageName } = runtime.db.settings;
    const dateInfo = formatDateParts(evt.date);
    const qrPayload = buildQrPayload(evt, reg);
    const qrSvg = window.CampusQR
      ? window.CampusQR.toSvg(qrPayload, { size: 204, fg: '#14213D', bg: '#FAF6EE' })
      : `<div class="pass-code">${escapeHtml(reg.passCode)}</div>`;

    const bodyHtml = `
      <div class="pass-card">
        <div class="pass-header">
          <div>
            <div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.06em; opacity:0.8;">${escapeHtml(pageName)} · Entry QR Ticket</div>
            <div style="font-family:var(--font-display); font-size:1.25rem; font-weight:700;">${escapeHtml(evt.title)}</div>
          </div>
          <span class="badge badge-cream">${reg.checkedIn ? 'Checked In' : 'Confirmed'}</span>
        </div>
        <div class="pass-body">
          <div class="qr-ticket-center">
            <div class="qr-svg-wrap">${qrSvg}</div>
            <div class="pass-code">${escapeHtml(reg.passCode)}</div>
            <div style="font-size:0.78rem; color:var(--navy-muted); text-align:center;">
              Present or scan this QR code at the venue entrance for check-in.
            </div>
          </div>
          <div class="form-grid-2" style="font-size:0.88rem;">
            <div><strong>Attendee:</strong><br/>${escapeHtml(user.name)}</div>
            <div><strong>Campus ID:</strong><br/>${escapeHtml(user.studentId || 'Student')}</div>
            <div><strong>Date &amp; Time:</strong><br/>${escapeHtml(dateInfo.full)} · ${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}</div>
            <div><strong>Venue:</strong><br/>${escapeHtml(evt.venue)}</div>
          </div>
        </div>
      </div>
    `;

    openModal('Event Entry QR Code', bodyHtml, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Close</button>
      <button type="button" class="btn btn-outline" data-action="download-qr" data-event-id="${escapeHtml(evt.id)}">Download QR</button>
      <button type="button" class="btn btn-primary" onclick="window.print()">Print QR</button>
    `);
  }

  function openEventFormModal(eventId = null) {
    const evt = eventId ? runtime.db.events.find((e) => e.id === eventId) : null;
    const isEdit = Boolean(evt);
    const data = evt || {
      title: '',
      category: CATEGORIES[0],
      date: '2026-12-22',
      startTime: '14:00',
      endTime: '16:00',
      venue: '',
      organizer: '',
      capacity: 100,
      status: 'Open',
      featured: false,
      description: '',
      highlights: ''
    };

    const categoryOptions = CATEGORIES.map(
      (c) => `<option value="${escapeHtml(c)}" ${data.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
    ).join('');

    const statusOptions = ['Open', 'Closed', 'Cancelled'].map(
      (s) => `<option value="${s}" ${data.status === s ? 'selected' : ''}>${s}</option>`
    ).join('');

    const bodyHtml = `
      <form id="event-form" class="auth-form" data-event-id="${escapeHtml(eventId || '')}">
        <div class="field">
          <label for="evt-title">Event Title</label>
          <input class="input" id="evt-title" name="title" required value="${escapeHtml(data.title)}" placeholder="e.g., Robotics Demo Day" />
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="evt-category">Category</label>
            <select class="select" id="evt-category" name="category">${categoryOptions}</select>
          </div>
          <div class="field">
            <label for="evt-status">Registration Status</label>
            <select class="select" id="evt-status" name="status">${statusOptions}</select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="evt-date">Date</label>
            <input class="input" id="evt-date" name="date" type="date" required value="${escapeHtml(data.date)}" />
          </div>
          <div class="field">
            <label for="evt-capacity">Participant Capacity</label>
            <input class="input" id="evt-capacity" name="capacity" type="number" min="1" max="10000" required value="${escapeHtml(data.capacity)}" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="evt-start">Start Time</label>
            <input class="input" id="evt-start" name="startTime" type="time" required value="${escapeHtml(data.startTime)}" />
          </div>
          <div class="field">
            <label for="evt-end">End Time</label>
            <input class="input" id="evt-end" name="endTime" type="time" required value="${escapeHtml(data.endTime)}" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="evt-venue">Campus Venue</label>
            <input class="input" id="evt-venue" name="venue" required value="${escapeHtml(data.venue)}" placeholder="e.g., Founders Auditorium" />
          </div>
          <div class="field">
            <label for="evt-organizer">Organizer / Club / Dept</label>
            <input class="input" id="evt-organizer" name="organizer" required value="${escapeHtml(data.organizer)}" placeholder="e.g., Engineering Society" />
          </div>
        </div>
        <div class="field">
          <label for="evt-desc">Description</label>
          <textarea class="textarea" id="evt-desc" name="description" required placeholder="Describe what attendees can expect...">${escapeHtml(data.description)}</textarea>
        </div>
        <div class="field">
          <label for="evt-highlights">Highlights / Entry Instructions (optional)</label>
          <input class="input" id="evt-highlights" name="highlights" value="${escapeHtml(data.highlights || '')}" placeholder="e.g., Refreshments provided; bring student ID." />
        </div>
        <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; font-weight:600; cursor:pointer;">
          <input type="checkbox" name="featured" ${data.featured ? 'checked' : ''} />
          Highlight as Featured Campus Event
        </label>
      </form>
    `;

    openModal(isEdit ? 'Edit Campus Event' : 'Create New Campus Event', bodyHtml, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" form="event-form" class="btn btn-primary">${isEdit ? 'Save Changes' : 'Publish Event'}</button>
    `);
  }

  function openDeleteConfirmModal(eventId) {
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!evt) return;
    const count = getEventParticipantCount(eventId);
    openModal('Delete Event', `
      <p style="margin-top:0;">Are you sure you want to permanently delete <strong>${escapeHtml(evt.title)}</strong>?</p>
      <p style="margin-bottom:0; color:var(--navy-muted); font-size:0.9rem;">
        This event currently has <strong>${count} registered participant(s)</strong>. Deleting it will remove the event and all associated registrations.
      </p>
    `, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Keep Event</button>
      <button type="button" class="btn btn-danger" data-action="confirm-delete-event" data-event-id="${escapeHtml(evt.id)}">Delete Permanently</button>
    `);
  }

  function openAddParticipantModal(eventId) {
    const evt = runtime.db.events.find((e) => e.id === eventId);
    if (!evt) return;
    const existingIds = new Set(getEventRegistrations(eventId).map((r) => r.userId));
    const availableStudents = runtime.db.users.filter(
      (u) => u.role === 'user' && u.active !== false && !existingIds.has(u.id)
    );

    const options = availableStudents.map(
      (u) => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name)} (${escapeHtml(u.email)} · ${escapeHtml(u.studentId)})</option>`
    ).join('');

    const bodyHtml = availableStudents.length
      ? `
        <form id="add-participant-form" class="auth-form" data-event-id="${escapeHtml(eventId)}">
          <p style="margin:0; font-size:0.9rem; color:var(--navy-muted);">
            Enroll a student directly into <strong>${escapeHtml(evt.title)}</strong>.
          </p>
          <div class="field">
            <label for="enroll-user-id">Select Student Account</label>
            <select class="select" id="enroll-user-id" name="userId" required>${options}</select>
          </div>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; font-weight:600; cursor:pointer;">
            <input type="checkbox" name="checkedIn" />
            Mark as Checked In immediately
          </label>
        </form>
      `
      : `<p style="margin:0; color:var(--navy-muted);">All active student accounts are already registered for this event. You can create a new student account under <strong>Users &amp; Roles</strong>.</p>`;

    openModal('Add Participant', bodyHtml, availableStudents.length ? `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" form="add-participant-form" class="btn btn-primary">Enroll Student</button>
    ` : `<button type="button" class="btn btn-primary" data-action="close-modal">Close</button>`);
  }

  function openCreateUserModal() {
    openModal('Create Campus Account', `
      <form id="create-user-form" class="auth-form">
        <div class="form-grid-2">
          <div class="field">
            <label for="new-user-name">Full Name</label>
            <input class="input" id="new-user-name" name="name" required placeholder="e.g., Priya Nair" />
          </div>
          <div class="field">
            <label for="new-user-role">Role</label>
            <select class="select" id="new-user-role" name="role">
              <option value="user">Student / User</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="new-user-email">Campus Email</label>
            <input class="input" id="new-user-email" name="email" type="email" required placeholder="name@vitap.ac.in" />
          </div>
          <div class="field">
            <label for="new-user-sid">Student / Staff ID</label>
            <input class="input" id="new-user-sid" name="studentId" required placeholder="VITAP-2026-1405" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="new-user-dept">Department / Affiliation</label>
            <input class="input" id="new-user-dept" name="department" required placeholder="e.g., Data Science · Senior" />
          </div>
          <div class="field">
            <label for="new-user-pass">Temporary Password</label>
            <input class="input" id="new-user-pass" name="password" type="password" required minlength="4" value="campus123" />
          </div>
        </div>
      </form>
    `, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" form="create-user-form" class="btn btn-primary">Create Account</button>
    `);
  }

  function openEditProfileModal(user) {
    openModal('My Campus Profile', `
      <form id="profile-form" class="auth-form">
        <div class="field">
          <label for="prof-name">Full Name</label>
          <input class="input" id="prof-name" name="name" required value="${escapeHtml(user.name)}" />
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label for="prof-sid">Student / Staff ID</label>
            <input class="input" id="prof-sid" name="studentId" required value="${escapeHtml(user.studentId || '')}" />
          </div>
          <div class="field">
            <label for="prof-dept">Department &amp; Year</label>
            <input class="input" id="prof-dept" name="department" required value="${escapeHtml(user.department || '')}" />
          </div>
        </div>
      </form>
    `, `
      <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button type="submit" form="profile-form" class="btn btn-primary">Save Profile</button>
    `);
  }

  async function handleGoogleCredential(response) {
    if (!response || !response.credential) {
      runtime.authError = 'Google Sign-In did not return a credential.';
      render();
      return;
    }
    try {
      const auth = await apiJson('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({
          idToken: response.credential,
          roleChoice: runtime.loginRoleChoice
        })
      });
      writeTabSession(auth.user.id, auth.sessionId);
      await refreshFromServer();
      runtime.authError = '';
      runtime.userTab = 'events';
      runtime.adminTab = 'overview';
      showToast(`Signed in with Google as ${auth.user.name}!`);
      render();
      await processPendingCheckIn();
    } catch (err) {
      runtime.authError = err.message;
      render();
    }
  }

  function mountGoogleSignInButton(attempt = 0) {
    const container = document.getElementById('google-signin-btn');
    if (!container || !runtime.googleClientId) return;

    if (!window.google?.accounts?.id) {
      if (attempt < 20) {
        setTimeout(() => mountGoogleSignInButton(attempt + 1), 250);
      }
      return;
    }

    container.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: runtime.googleClientId,
      callback: handleGoogleCredential
    });
    window.google.accounts.id.renderButton(container, {
      theme: 'outline',
      size: 'large',
      shape: 'rectangular',
      text: 'signin_with',
      width: Math.min(392, container.parentElement?.clientWidth || 360)
    });
  }

  /* ------------------------------------------------------------------------
     Rendering: Login / Signup Page
     ------------------------------------------------------------------------ */
  function renderAuthPage() {
    const { settings } = runtime.db;
    const totalEvents = runtime.totalEventCount || runtime.db.events.length;
    const openEvents = runtime.openEventCount || runtime.db.events.filter((e) => getEffectiveStatus(e) === 'Open').length;
    const totalRegs = runtime.totalRegistrationCount || runtime.db.registrations.length;

    const googleSectionHtml = runtime.googleClientId
      ? `
        <div class="auth-divider">or</div>
        <div id="google-signin-btn" class="google-signin-wrap"></div>
      `
      : `
        <div class="google-setup-note">
          Google Sign-In is ready — set <code>GOOGLE_CLIENT_ID</code> in environment variables to display the Google button.
        </div>
      `;

    const authCardBody = runtime.authMode === 'login'
      ? `
        <h2 class="auth-card-title">Welcome back</h2>
        <p class="auth-card-sub">Sign in to access ${escapeHtml(settings.pageName)} on <strong>${escapeHtml(settings.customDomain)}</strong>.</p>

        <div class="role-selector" role="group" aria-label="Account role">
          <button type="button" class="role-option ${runtime.loginRoleChoice === 'user' ? 'active' : ''}" data-action="select-login-role" data-role="user">
            <strong>Student / User</strong>
            <span>Browse &amp; register for events</span>
          </button>
          <button type="button" class="role-option ${runtime.loginRoleChoice === 'admin' ? 'active' : ''}" data-action="select-login-role" data-role="admin">
            <strong>Campus Admin</strong>
            <span>Manage events &amp; rosters</span>
          </button>
        </div>

        ${runtime.authError ? `<div class="auth-error" style="margin-bottom:14px;">${escapeHtml(runtime.authError)}</div>` : ''}

        <form id="login-form" class="auth-form">
          <div class="field">
            <label for="login-email">Campus Email</label>
            <input class="input" id="login-email" name="email" type="email" required placeholder="${runtime.loginRoleChoice === 'admin' ? 'admin@vitap.ac.in' : 'alex.chen@vitap.ac.in'}" />
          </div>
          <div class="field">
            <label for="login-password">Password</label>
            <input class="input" id="login-password" name="password" type="password" required placeholder="Enter your password" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg btn-block">
            Sign In as ${runtime.loginRoleChoice === 'admin' ? 'Administrator' : 'Student'}
          </button>
        </form>
        ${googleSectionHtml}
      `
      : `
        <h2 class="auth-card-title">Student Sign Up</h2>
        <p class="auth-card-sub">Create your student account to register for events across ${escapeHtml(settings.institutionName)}.</p>

        ${runtime.authError ? `<div class="auth-error" style="margin-bottom:14px;">${escapeHtml(runtime.authError)}</div>` : ''}

        <form id="signup-form" class="auth-form">
          <div class="field">
            <label for="signup-name">Full Name</label>
            <input class="input" id="signup-name" name="name" required placeholder="e.g., Jordan Taylor" />
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label for="signup-email">Campus Email</label>
              <input class="input" id="signup-email" name="email" type="email" required placeholder="you@vitap.ac.in" />
            </div>
            <div class="field">
              <label for="signup-sid">Student ID</label>
              <input class="input" id="signup-sid" name="studentId" required placeholder="VITAP-2026-1500" />
            </div>
          </div>
          <div class="field">
            <label for="signup-dept">Department &amp; Year</label>
            <input class="input" id="signup-dept" name="department" required placeholder="e.g., Mechanical Engineering · Sophomore" />
          </div>
          <div class="field">
            <label for="signup-password">Password</label>
            <input class="input" id="signup-password" name="password" type="password" required minlength="4" placeholder="Minimum 4 characters" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg btn-block">Create Student Account</button>
        </form>
      `;

    const showAuthSub = settings.institutionName && settings.institutionName.trim() !== settings.pageName.trim();

    return `
      <div class="auth-page">
        <section class="auth-hero">
          <div class="auth-brand-top">
            <div class="brand-lockup">
              <div>
                <div class="brand-name">${escapeHtml(settings.pageName)}</div>
                ${showAuthSub ? `<div class="brand-sub">${escapeHtml(settings.institutionName)}</div>` : ''}
              </div>
            </div>
            <span class="domain-pill">
              <span class="domain-dot"></span>
              ${escapeHtml(settings.customDomain)}
            </span>
          </div>

          <div class="auth-hero-body">
            <span class="auth-eyebrow">${escapeHtml(settings.tagline)}</span>
            <h1 class="auth-hero-title">Every campus gathering, lecture &amp; gala in one place.</h1>
            <p class="auth-hero-desc">
              Students discover upcoming events, reserve seats, and carry digital passes.
              Campus administrators publish events, monitor real-time capacity, and manage participant rosters.
            </p>
            <div class="auth-preview-grid">
              <div class="auth-stat-card">
                <div class="auth-stat-value">${totalEvents}</div>
                <div class="auth-stat-label">Scheduled Campus Events (${openEvents} open)</div>
              </div>
              <div class="auth-stat-card">
                <div class="auth-stat-value">${totalRegs}</div>
                <div class="auth-stat-label">Active Student Registrations</div>
              </div>
            </div>
          </div>

          <div class="auth-hero-footer">
            <span>Portal: <strong>${escapeHtml(settings.pageName)}</strong></span>
            <span>Domain: <strong>https://${escapeHtml(settings.customDomain)}</strong></span>
          </div>
        </section>

        <section class="auth-panel">
          <div class="auth-card">
            <div class="auth-tabs" role="tablist">
              <button type="button" class="auth-tab ${runtime.authMode === 'login' ? 'active' : ''}" data-action="switch-auth-mode" data-mode="login">Sign In</button>
              <button type="button" class="auth-tab ${runtime.authMode === 'signup' ? 'active' : ''}" data-action="switch-auth-mode" data-mode="signup">Create Account</button>
            </div>
            ${authCardBody}
          </div>
        </section>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Rendering: User / Student Workspace
     ------------------------------------------------------------------------ */
  function renderEventCard(evt, user) {
    const count = getEventParticipantCount(evt.id);
    const capacity = Math.max(1, Number(evt.capacity || 1));
    const pct = Math.min(100, Math.round((count / capacity) * 100));
    const remaining = Math.max(0, capacity - count);
    const reg = getUserRegistration(evt.id, user.id);
    const effective = getEffectiveStatus(evt);
    const dateInfo = formatDateParts(evt.date);

    let actionBtn = '';
    if (reg) {
      actionBtn = `
        <button type="button" class="btn btn-outline btn-sm" data-action="open-pass" data-event-id="${escapeHtml(evt.id)}">QR Code</button>
        <button type="button" class="btn btn-danger btn-sm" data-action="cancel-registration" data-event-id="${escapeHtml(evt.id)}">Cancel</button>
      `;
    } else {
      actionBtn = `
        <button type="button" class="btn btn-primary btn-sm" data-action="register-event" data-event-id="${escapeHtml(evt.id)}" ${effective !== 'Open' ? 'disabled' : ''}>
          ${effective === 'Open' ? 'Register' : effective}
        </button>
      `;
    }

    return `
      <article class="event-card">
        <div class="event-card-top">
          <div class="event-date-box">
            <span class="month">${escapeHtml(dateInfo.month)}</span>
            <span class="day">${escapeHtml(dateInfo.day)}</span>
          </div>
          <div class="event-top-badges">
            <span class="badge badge-cream">${escapeHtml(evt.category)}</span>
            ${evt.featured ? '<span class="domain-pill" style="font-size:0.7rem; padding:2px 8px;">Featured</span>' : ''}
          </div>
        </div>

        <div class="event-card-body">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            ${statusBadgeHtml(effective, Boolean(reg))}
            <span style="font-size:0.78rem; color:var(--navy-muted); font-weight:600;">${escapeHtml(dateInfo.full)}</span>
          </div>

          <h3 class="event-title">${escapeHtml(evt.title)}</h3>
          <p class="event-desc">${escapeHtml(evt.description)}</p>

          <div class="event-meta-list">
            <div class="event-meta-item"><strong>Time:</strong> ${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}</div>
            <div class="event-meta-item"><strong>Venue:</strong> ${escapeHtml(evt.venue)}</div>
            <div class="event-meta-item"><strong>Host:</strong> ${escapeHtml(evt.organizer)}</div>
          </div>

          <div class="capacity-wrap">
            <div class="capacity-row">
              <span>${count} / ${capacity} registered</span>
              <span>${remaining} spots left</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="event-card-footer">
          <button type="button" class="btn btn-ghost btn-sm" data-action="view-event" data-event-id="${escapeHtml(evt.id)}">Details</button>
          <div style="display:flex; gap:8px;">
            ${actionBtn}
          </div>
        </div>
      </article>
    `;
  }

  function renderUserEventsView(user) {
    const q = runtime.searchQuery.trim().toLowerCase();
    let list = runtime.db.events.filter((evt) => {
      if (runtime.categoryFilter !== 'All' && evt.category !== runtime.categoryFilter) return false;
      const isReg = Boolean(getUserRegistration(evt.id, user.id));
      const eff = getEffectiveStatus(evt);
      if (runtime.availabilityFilter === 'Open' && eff !== 'Open') return false;
      if (runtime.availabilityFilter === 'Registered' && !isReg) return false;
      if (q) {
        const hay = `${evt.title} ${evt.venue} ${evt.organizer} ${evt.category} ${evt.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (runtime.sortBy === 'popular') {
        return getEventParticipantCount(b.id) - getEventParticipantCount(a.id);
      }
      if (runtime.sortBy === 'date-desc') {
        return String(b.date).localeCompare(String(a.date));
      }
      return String(a.date).localeCompare(String(b.date));
    });

    const myRegsCount = runtime.db.registrations.filter((r) => r.userId === user.id).length;
    const openCount = runtime.db.events.filter((e) => getEffectiveStatus(e) === 'Open').length;

    const categoryOpts = ['All', ...CATEGORIES]
      .map((c) => `<option value="${escapeHtml(c)}" ${runtime.categoryFilter === c ? 'selected' : ''}>${c === 'All' ? 'All Categories' : escapeHtml(c)}</option>`)
      .join('');

    return `
      <section class="page-banner">
        <div>
          <h1>Explore Campus Events</h1>
          <p>Welcome, ${escapeHtml(user.name)}. Browse upcoming programs, check live seat availability, and register in one click.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <span class="domain-pill">${openCount} Open Events</span>
          <span class="domain-pill">${myRegsCount} My Registrations</span>
        </div>
      </section>

      <div class="toolbar">
        <div class="toolbar-group">
          <div class="search-input-wrap">
            <span class="search-icon" aria-hidden="true">&#128269;</span>
            <input class="input" id="user-event-search" type="search" value="${escapeHtml(runtime.searchQuery)}" placeholder="Search events, venues, clubs..." />
          </div>
          <select class="select" id="user-category-filter" style="width:auto; min-width:170px;">
            ${categoryOpts}
          </select>
          <select class="select" id="user-availability-filter" style="width:auto; min-width:155px;">
            <option value="All" ${runtime.availabilityFilter === 'All' ? 'selected' : ''}>All Statuses</option>
            <option value="Open" ${runtime.availabilityFilter === 'Open' ? 'selected' : ''}>Open Only</option>
            <option value="Registered" ${runtime.availabilityFilter === 'Registered' ? 'selected' : ''}>Registered by Me</option>
          </select>
          <select class="select" id="user-sort-select" style="width:auto; min-width:155px;">
            <option value="date-asc" ${runtime.sortBy === 'date-asc' ? 'selected' : ''}>Soonest First</option>
            <option value="popular" ${runtime.sortBy === 'popular' ? 'selected' : ''}>Most Participants</option>
            <option value="date-desc" ${runtime.sortBy === 'date-desc' ? 'selected' : ''}>Latest First</option>
          </select>
        </div>
      </div>

      ${list.length
        ? `<div class="events-grid">${list.map((evt) => renderEventCard(evt, user)).join('')}</div>`
        : `
          <div class="empty-state">
            <h3>No matching campus events</h3>
            <p>Try clearing your search or changing the category filter.</p>
            <button type="button" class="btn btn-primary" data-action="reset-user-filters">Show All Events</button>
          </div>
        `
      }
    `;
  }

  function renderUserRegistrationsView(user) {
    const myRegs = runtime.db.registrations
      .filter((r) => r.userId === user.id)
      .map((reg) => ({
        reg,
        evt: runtime.db.events.find((e) => e.id === reg.eventId)
      }))
      .filter((item) => Boolean(item.evt))
      .sort((a, b) => String(a.evt.date).localeCompare(String(b.evt.date)));

    return `
      <section class="page-banner">
        <div>
          <h1>My Event Registrations</h1>
          <p>Carry your scannable entry QR codes, verify check-in status, or update your RSVPs.</p>
        </div>
        <button type="button" class="btn btn-cream" data-action="switch-user-tab" data-tab="events">Browse More Events</button>
      </section>

      ${myRegs.length
        ? `
          <div class="panel">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date &amp; Time</th>
                    <th>Venue</th>
                    <th>QR Ticket Code</th>
                    <th>Check-In</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${myRegs.map(({ reg, evt }) => {
                    const dateInfo = formatDateParts(evt.date);
                    return `
                      <tr>
                        <td>
                          <strong>${escapeHtml(evt.title)}</strong><br/>
                          <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(evt.category)} · ${escapeHtml(evt.organizer)}</span>
                        </td>
                        <td>
                          ${escapeHtml(dateInfo.full)}<br/>
                          <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}</span>
                        </td>
                        <td>${escapeHtml(evt.venue)}</td>
                        <td><span class="badge badge-navy">${escapeHtml(reg.passCode)}</span></td>
                        <td>${reg.checkedIn ? '<span class="badge badge-open">Checked In</span>' : '<span class="badge badge-subtle">Confirmed</span>'}</td>
                        <td>
                          <div class="table-actions">
                            <button type="button" class="btn btn-outline btn-sm" data-action="open-pass" data-event-id="${escapeHtml(evt.id)}">QR Code</button>
                            <button type="button" class="btn btn-ghost btn-sm" data-action="view-event" data-event-id="${escapeHtml(evt.id)}">Details</button>
                            <button type="button" class="btn btn-danger btn-sm" data-action="cancel-registration" data-event-id="${escapeHtml(evt.id)}">Cancel</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `
        : `
          <div class="empty-state">
            <h3>You haven't registered for any events yet</h3>
            <p>Explore upcoming hackathons, galas, career expos, and workshops across campus.</p>
            <button type="button" class="btn btn-primary" data-action="switch-user-tab" data-tab="events">Discover Campus Events</button>
          </div>
        `
      }
    `;
  }

  function renderUserCalendarView(user) {
    const sorted = [...runtime.db.events].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const groups = new Map();
    sorted.forEach((evt) => {
      if (!groups.has(evt.date)) groups.set(evt.date, []);
      groups.get(evt.date).push(evt);
    });

    const groupsHtml = Array.from(groups.entries()).map(([date, evts]) => {
      const dateInfo = formatDateParts(date);
      return `
        <div class="agenda-group">
          <h3 class="agenda-date-heading">
            <span>${escapeHtml(dateInfo.full)}</span>
            <span class="badge badge-subtle">${evts.length} event(s)</span>
          </h3>
          ${evts.map((evt) => {
            const count = getEventParticipantCount(evt.id);
            const reg = getUserRegistration(evt.id, user.id);
            const eff = getEffectiveStatus(evt);
            return `
              <div class="agenda-item">
                <div>
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                    <span class="badge badge-navy">${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}</span>
                    <span class="badge badge-subtle">${escapeHtml(evt.category)}</span>
                    ${statusBadgeHtml(eff, Boolean(reg))}
                  </div>
                  <strong style="font-size:1.03rem;">${escapeHtml(evt.title)}</strong>
                  <div style="font-size:0.84rem; color:var(--navy-muted);">
                    ${escapeHtml(evt.venue)} · Hosted by ${escapeHtml(evt.organizer)} · ${count}/${evt.capacity} registered
                  </div>
                </div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn btn-outline btn-sm" data-action="view-event" data-event-id="${escapeHtml(evt.id)}">Details</button>
                  ${reg
                    ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-pass" data-event-id="${escapeHtml(evt.id)}">QR Code</button>`
                    : `<button type="button" class="btn btn-primary btn-sm" data-action="register-event" data-event-id="${escapeHtml(evt.id)}" ${eff !== 'Open' ? 'disabled' : ''}>${eff === 'Open' ? 'Register' : eff}</button>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    return `
      <section class="page-banner">
        <div>
          <h1>Campus Master Calendar</h1>
          <p>Chronological schedule of every confirmed event across ${escapeHtml(runtime.db.settings.institutionName)}.</p>
        </div>
      </section>
      <div class="panel">${groupsHtml || '<p>No scheduled events.</p>'}</div>
    `;
  }

  /* ------------------------------------------------------------------------
     Rendering: Admin Console
     ------------------------------------------------------------------------ */
  function renderAdminOverview() {
    const events = runtime.db.events;
    const totalEvents = events.length;
    const openEvents = events.filter((e) => getEffectiveStatus(e) === 'Open').length;
    const totalRegs = runtime.db.registrations.length;
    const totalCap = events.reduce((acc, e) => acc + Number(e.capacity || 0), 0);
    const fillRate = totalCap > 0 ? Math.round((totalRegs / totalCap) * 100) : 0;
    const studentCount = runtime.db.users.filter((u) => u.role === 'user').length;
    const checkedInCount = runtime.db.registrations.filter((r) => r.checkedIn).length;

    const sortedEvents = [...events].sort((a, b) => getEventParticipantCount(b.id) - getEventParticipantCount(a.id));

    return `
      <section class="page-banner">
        <div>
          <h1>Campus Events Admin Console</h1>
          <p>Create and manage campus events, monitor participant turnout per event, and configure portal domain settings.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-cream" data-action="open-create-event">+ Add New Event</button>
          <button type="button" class="btn btn-outline-cream" data-action="open-qr-scanner">Scan QR Camera</button>
          <button type="button" class="btn btn-outline-cream" data-action="switch-admin-tab" data-tab="participants">View Rosters</button>
        </div>
      </section>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Campus Events</div>
          <div class="kpi-value">${totalEvents}</div>
          <div class="kpi-note">${openEvents} currently open for registration</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Participants</div>
          <div class="kpi-value">${totalRegs}</div>
          <div class="kpi-note">${checkedInCount} checked in across events</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Overall Capacity Fill</div>
          <div class="kpi-value">${fillRate}%</div>
          <div class="kpi-note">${totalRegs} of ${totalCap} total seats filled</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Registered Students</div>
          <div class="kpi-value">${studentCount}</div>
          <div class="kpi-note">${runtime.db.users.filter((u) => u.role === 'admin').length} admin account(s)</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Participants Per Event</h2>
            <p class="panel-sub">Real-time enrollment counts and capacity utilization across all campus events.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-action="switch-admin-tab" data-tab="events">Manage All Events</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Date</th>
                <th>Status</th>
                <th>Participants</th>
                <th>Capacity Fill</th>
                <th>Checked In</th>
                <th>Roster</th>
              </tr>
            </thead>
            <tbody>
              ${sortedEvents.map((evt) => {
                const regs = getEventRegistrations(evt.id);
                const count = regs.length;
                const cap = Math.max(1, Number(evt.capacity || 1));
                const pct = Math.min(100, Math.round((count / cap) * 100));
                const checked = regs.filter((r) => r.checkedIn).length;
                const eff = getEffectiveStatus(evt);
                return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(evt.title)}</strong><br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(evt.category)} · ${escapeHtml(evt.venue)}</span>
                    </td>
                    <td>${escapeHtml(formatDateParts(evt.date).full)}</td>
                    <td>${statusBadgeHtml(eff, false)}</td>
                    <td><strong>${count}</strong> / ${cap}</td>
                    <td style="min-width:150px;">
                      <div style="display:flex; align-items:center; gap:8px;">
                        <div class="progress-track" style="flex:1;">
                          <div class="progress-fill" style="width:${pct}%"></div>
                        </div>
                        <span style="font-size:0.78rem; font-weight:700;">${pct}%</span>
                      </div>
                    </td>
                    <td>${checked} / ${count}</td>
                    <td>
                      <button type="button" class="btn btn-outline btn-sm" data-action="inspect-roster" data-event-id="${escapeHtml(evt.id)}">
                        Inspect (${count})
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminEventsView() {
    const q = runtime.adminEventSearch.trim().toLowerCase();
    const filtered = runtime.db.events.filter((evt) => {
      if (!q) return true;
      return `${evt.title} ${evt.venue} ${evt.organizer} ${evt.category}`.toLowerCase().includes(q);
    }).sort((a, b) => String(a.date).localeCompare(String(b.date)));

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Manage Campus Events</h2>
            <p class="panel-sub">Add new events, edit details, toggle registration status, or delete events.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <div class="search-input-wrap" style="min-width:220px;">
              <span class="search-icon" aria-hidden="true">&#128269;</span>
              <input class="input" id="admin-event-search" type="search" value="${escapeHtml(runtime.adminEventSearch)}" placeholder="Filter events..." />
            </div>
            <button type="button" class="btn btn-primary" data-action="open-create-event">+ Add New Event</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Schedule &amp; Venue</th>
                <th>Participants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map((evt) => {
                const count = getEventParticipantCount(evt.id);
                const eff = getEffectiveStatus(evt);
                return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(evt.title)}</strong>
                      ${evt.featured ? '<span class="badge badge-navy" style="margin-left:6px;">Featured</span>' : ''}
                      <br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(evt.category)} · ${escapeHtml(evt.organizer)}</span>
                    </td>
                    <td>
                      ${escapeHtml(formatDateParts(evt.date).full)} · ${escapeHtml(formatTimeRange(evt.startTime, evt.endTime))}<br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(evt.venue)}</span>
                    </td>
                    <td>
                      <button type="button" class="btn btn-subtle btn-sm badge badge-subtle" data-action="inspect-roster" data-event-id="${escapeHtml(evt.id)}">
                        ${count} / ${evt.capacity} participants
                      </button>
                    </td>
                    <td>${statusBadgeHtml(eff, false)}</td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-action="edit-event" data-event-id="${escapeHtml(evt.id)}">Edit</button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-event-status" data-event-id="${escapeHtml(evt.id)}">
                          ${evt.status === 'Open' ? 'Close' : 'Reopen'}
                        </button>
                        <button type="button" class="btn btn-danger btn-sm" data-action="delete-event" data-event-id="${escapeHtml(evt.id)}">Delete</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') : `
                <tr><td colspan="5" style="text-align:center; padding:28px; color:var(--navy-muted);">No events match your search.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminParticipantsView() {
    const events = runtime.db.events;
    if (!events.length) {
      return `
        <div class="empty-state">
          <h3>No events available</h3>
          <p>Create a campus event first to view and manage participant rosters.</p>
          <button type="button" class="btn btn-primary" data-action="open-create-event">+ Add New Event</button>
        </div>
      `;
    }

    if (!events.some((e) => e.id === runtime.selectedRosterEventId)) {
      runtime.selectedRosterEventId = events[0].id;
    }

    const activeEvt = events.find((e) => e.id === runtime.selectedRosterEventId);
    const regs = getEventRegistrations(activeEvt.id);
    const q = runtime.rosterSearch.trim().toLowerCase();

    const rows = regs
      .map((reg) => ({
        reg,
        user: runtime.db.users.find((u) => u.id === reg.userId)
      }))
      .filter(({ reg, user }) => {
        if (!q) return true;
        const hay = `${user?.name || ''} ${user?.email || ''} ${user?.studentId || ''} ${reg.passCode}`.toLowerCase();
        return hay.includes(q);
      });

    const checkedCount = regs.filter((r) => r.checkedIn).length;
    const remaining = Math.max(0, activeEvt.capacity - regs.length);

    return `
      <div class="admin-split">
        <aside class="panel" style="padding:16px;">
          <h3 class="panel-title" style="font-size:1.05rem; margin-bottom:12px;">Select Event (${events.length})</h3>
          <div class="roster-event-list">
            ${events.map((evt) => {
              const count = getEventParticipantCount(evt.id);
              const isActive = evt.id === activeEvt.id;
              return `
                <button type="button" class="roster-event-btn ${isActive ? 'active' : ''}" data-action="select-roster-event" data-event-id="${escapeHtml(evt.id)}">
                  <strong>${escapeHtml(evt.title)}</strong>
                  <span>${count} / ${evt.capacity} participants · ${escapeHtml(formatDateParts(evt.date).month)} ${escapeHtml(formatDateParts(evt.date).day)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </aside>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">${escapeHtml(activeEvt.title)}</h2>
              <p class="panel-sub">
                ${escapeHtml(formatDateParts(activeEvt.date).full)} · ${escapeHtml(activeEvt.venue)} ·
                <strong>${regs.length} / ${activeEvt.capacity}</strong> participants (${remaining} remaining · ${checkedCount} checked in)
              </p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" data-action="open-qr-scanner" data-event-id="${escapeHtml(activeEvt.id)}">Scan QR Camera</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="open-add-participant" data-event-id="${escapeHtml(activeEvt.id)}">+ Add Participant</button>
              <button type="button" class="btn btn-outline btn-sm" data-action="export-roster" data-event-id="${escapeHtml(activeEvt.id)}">Export CSV</button>
            </div>
          </div>

          <div class="toolbar" style="margin-bottom:14px;">
            <div class="search-input-wrap" style="min-width:240px;">
              <span class="search-icon" aria-hidden="true">&#128269;</span>
              <input class="input" id="roster-search" type="search" value="${escapeHtml(runtime.rosterSearch)}" placeholder="Search name, email, ID, or QR code..." />
            </div>
            <form id="qr-checkin-form" class="qr-checkin-bar" data-event-id="${escapeHtml(activeEvt.id)}">
              <input class="input" name="code" required placeholder="Scan or enter QR code (e.g. VITAP-1042)" />
              <button type="submit" class="btn btn-primary btn-sm">Verify &amp; Check In</button>
            </form>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Student ID &amp; Dept</th>
                  <th>QR Code</th>
                  <th>Registered At</th>
                  <th>Check-In</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length ? rows.map(({ reg, user }) => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(user?.name || 'Removed User')}</strong><br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(user?.email || '')}</span>
                    </td>
                    <td>
                      ${escapeHtml(user?.studentId || '—')}<br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(user?.department || '')}</span>
                    </td>
                    <td><span class="badge badge-navy">${escapeHtml(reg.passCode)}</span></td>
                    <td style="font-size:0.82rem;">${escapeHtml(formatTimestamp(reg.registeredAt))}</td>
                    <td>
                      <button type="button" class="btn btn-sm ${reg.checkedIn ? 'btn-primary' : 'btn-outline'}" data-action="toggle-checkin" data-reg-id="${escapeHtml(reg.id)}">
                        ${reg.checkedIn ? 'Checked In' : 'Mark Present'}
                      </button>
                    </td>
                    <td>
                      <button type="button" class="btn btn-danger btn-sm" data-action="remove-registration" data-reg-id="${escapeHtml(reg.id)}">Remove</button>
                    </td>
                  </tr>
                `).join('') : `
                  <tr><td colspan="6" style="text-align:center; padding:26px; color:var(--navy-muted);">No participants found for this event.</td></tr>
                `}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  function renderAdminUsersView(currentUser) {
    const q = runtime.userSearch.trim().toLowerCase();
    const users = runtime.db.users.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.email} ${u.studentId} ${u.department} ${u.role}`.toLowerCase().includes(q);
    });

    const onlineUserIds = new Set(runtime.activeSessions.map((s) => s.userId));

    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Campus Users &amp; Role Management</h2>
            <p class="panel-sub">Create admin accounts for yourself and your team, promote students to Admin, and monitor live active sessions.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <div class="search-input-wrap" style="min-width:220px;">
              <span class="search-icon" aria-hidden="true">&#128269;</span>
              <input class="input" id="admin-user-search" type="search" value="${escapeHtml(runtime.userSearch)}" placeholder="Search users..." />
            </div>
            <button type="button" class="btn btn-primary" data-action="open-create-user">+ Create Account</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name &amp; Email</th>
                <th>ID &amp; Department</th>
                <th>Role</th>
                <th>Live Presence</th>
                <th>Status</th>
                <th>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users.map((u) => {
                const isSelf = u.id === currentUser.id;
                const isOnline = onlineUserIds.has(u.id) || isSelf;
                return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(u.name)}</strong> ${isSelf ? '<span class="badge badge-subtle">You</span>' : ''}
                      <span class="badge badge-subtle" style="margin-left:4px;">${u.authProvider === 'google' ? 'Google' : 'Email'}</span><br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(u.email)}</span>
                    </td>
                    <td>
                      ${escapeHtml(u.studentId || '—')}<br/>
                      <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(u.department || '—')}</span>
                    </td>
                    <td>
                      <span class="badge ${u.role === 'admin' ? 'badge-navy' : 'badge-cream'}">${u.role === 'admin' ? 'Admin' : 'Student'}</span>
                    </td>
                    <td>
                      <span class="badge ${isOnline ? 'badge-open' : 'badge-subtle'}">
                        <span class="${isOnline ? 'online-dot' : 'offline-dot'}"></span>
                        ${isOnline ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td>
                      <span class="badge ${u.active !== false ? 'badge-open' : 'badge-danger'}">${u.active !== false ? 'Active' : 'Suspended'}</span>
                    </td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-action="toggle-user-role" data-user-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled' : ''}>
                          ${u.role === 'admin' ? 'Make Student' : 'Make Admin'}
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-user-active" data-user-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled' : ''}>
                          ${u.active !== false ? 'Suspend' : 'Activate'}
                        </button>
                        <button type="button" class="btn btn-danger btn-sm" data-action="delete-user" data-user-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled' : ''}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      ${runtime.serverMode ? `
        <div class="panel">
          <div class="panel-header">
            <div>
              <h3 class="panel-title" style="font-size:1.08rem;">Live Active Sessions (${runtime.activeSessions.length})</h3>
              <p class="panel-sub">Real-time view of every currently logged-in Admin and Student session.</p>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Session ID</th>
                  <th>Signed In At</th>
                  <th>Control</th>
                </tr>
              </thead>
              <tbody>
                ${runtime.activeSessions.length ? runtime.activeSessions.map((ses) => {
                  const u = runtime.db.users.find((usr) => usr.id === ses.userId);
                  const isCurrentTab = ses.sessionId === runtime.sessionId;
                  return `
                    <tr>
                      <td>
                        <strong>${escapeHtml(u?.name || 'Unknown')}</strong> ${isCurrentTab ? '<span class="badge badge-subtle">This Tab</span>' : ''}<br/>
                        <span style="font-size:0.78rem; color:var(--navy-muted);">${escapeHtml(u?.email || '')}</span>
                      </td>
                      <td><span class="badge ${u?.role === 'admin' ? 'badge-navy' : 'badge-cream'}">${u?.role === 'admin' ? 'Admin' : 'Student'}</span></td>
                      <td><code>${escapeHtml(ses.sessionId)}</code></td>
                      <td style="font-size:0.82rem;">${escapeHtml(formatTimestamp(ses.loginAt))}</td>
                      <td>
                        ${isCurrentTab
                          ? `<button type="button" class="btn btn-outline btn-sm" data-action="logout">Sign Out</button>`
                          : `<button type="button" class="btn btn-danger btn-sm" data-action="kick-session" data-session-id="${escapeHtml(ses.sessionId)}">Force Sign Out</button>`
                        }
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr><td colspan="5" style="text-align:center; padding:18px; color:var(--navy-muted);">No active sessions recorded yet.</td></tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  function renderAdminSettingsView() {
    const s = runtime.db.settings;
    return `
      <div class="panel">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">Portal Name &amp; Custom Domain Configuration</h2>
            <p class="panel-sub">Customize the official page name, custom domain name, and campus announcement banner.</p>
          </div>
          <span class="domain-pill domain-pill-dark">
            <span class="domain-dot"></span>
            Active: ${escapeHtml(s.customDomain)}
          </span>
        </div>

        <form id="settings-form" class="auth-form" style="max-width:740px;">
          <div class="form-grid-2">
            <div class="field">
              <label for="set-page-name">Page Name (Portal Title)</label>
              <input class="input" id="set-page-name" name="pageName" required value="${escapeHtml(s.pageName)}" />
            </div>
            <div class="field">
              <label for="set-custom-domain">Custom Domain Name</label>
              <input class="input" id="set-custom-domain" name="customDomain" required value="${escapeHtml(s.customDomain)}" placeholder="events.university.edu" />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="set-inst-name">Institution / Campus Name</label>
              <input class="input" id="set-inst-name" name="institutionName" required value="${escapeHtml(s.institutionName)}" />
            </div>
            <div class="field">
              <label for="set-tagline">Portal Tagline</label>
              <input class="input" id="set-tagline" name="tagline" required value="${escapeHtml(s.tagline)}" />
            </div>
          </div>

          <div class="field">
            <label for="set-announcement">Campus Announcement Banner (leave blank to hide)</label>
            <input class="input" id="set-announcement" name="announcement" value="${escapeHtml(s.announcement || '')}" />
          </div>

          <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:6px;">
            <button type="submit" class="btn btn-primary">Save Portal &amp; Domain Settings</button>
            <button type="button" class="btn btn-danger" data-action="reset-demo-data">Reset Sample Data</button>
          </div>
        </form>
      </div>

      <div class="panel">
        <h3 class="panel-title" style="font-size:1.08rem; margin-bottom:8px;">Custom Domain Deployment Reference</h3>
        <p style="margin:0 0 10px; font-size:0.88rem; color:var(--navy-muted);">
          A <code>CNAME</code> file is included in the project root with <strong>${escapeHtml(s.customDomain)}</strong> for static hosting (Netlify, Vercel, GitHub Pages).
          To preview with a custom hostname locally on Windows, map <code>127.0.0.1 ${escapeHtml(s.customDomain)}</code> in your system hosts file and visit <code>http://${escapeHtml(s.customDomain)}:8080</code>.
        </p>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Rendering: Authenticated Shell
     ------------------------------------------------------------------------ */
  function renderPortal(user) {
    const { settings } = runtime.db;
    const isAdmin = user.role === 'admin';

    const navTabsHtml = isAdmin
      ? `
        <button type="button" class="nav-tab ${runtime.adminTab === 'overview' ? 'active' : ''}" data-action="switch-admin-tab" data-tab="overview">Overview</button>
        <button type="button" class="nav-tab ${runtime.adminTab === 'events' ? 'active' : ''}" data-action="switch-admin-tab" data-tab="events">
          Manage Events <span class="nav-count">${runtime.db.events.length}</span>
        </button>
        <button type="button" class="nav-tab ${runtime.adminTab === 'participants' ? 'active' : ''}" data-action="switch-admin-tab" data-tab="participants">
          Participants &amp; Rosters <span class="nav-count">${runtime.db.registrations.length}</span>
        </button>
        <button type="button" class="nav-tab ${runtime.adminTab === 'users' ? 'active' : ''}" data-action="switch-admin-tab" data-tab="users">
          Users &amp; Roles <span class="nav-count">${runtime.db.users.length}</span>
        </button>
        <button type="button" class="nav-tab ${runtime.adminTab === 'settings' ? 'active' : ''}" data-action="switch-admin-tab" data-tab="settings">Portal &amp; Domain</button>
      `
      : `
        <button type="button" class="nav-tab ${runtime.userTab === 'events' ? 'active' : ''}" data-action="switch-user-tab" data-tab="events">
          All Events <span class="nav-count">${runtime.db.events.length}</span>
        </button>
        <button type="button" class="nav-tab ${runtime.userTab === 'my-events' ? 'active' : ''}" data-action="switch-user-tab" data-tab="my-events">
          My Registrations <span class="nav-count">${runtime.db.registrations.filter((r) => r.userId === user.id).length}</span>
        </button>
        <button type="button" class="nav-tab ${runtime.userTab === 'calendar' ? 'active' : ''}" data-action="switch-user-tab" data-tab="calendar">Campus Calendar</button>
      `;

    let mainHtml = '';
    if (isAdmin) {
      if (runtime.adminTab === 'overview') mainHtml = renderAdminOverview();
      else if (runtime.adminTab === 'events') mainHtml = renderAdminEventsView();
      else if (runtime.adminTab === 'participants') mainHtml = renderAdminParticipantsView();
      else if (runtime.adminTab === 'users') mainHtml = renderAdminUsersView(user);
      else mainHtml = renderAdminSettingsView();
    } else {
      if (runtime.userTab === 'events') mainHtml = renderUserEventsView(user);
      else if (runtime.userTab === 'my-events') mainHtml = renderUserRegistrationsView(user);
      else mainHtml = renderUserCalendarView(user);
    }

    return `
      <div class="portal-shell">
        ${settings.announcement ? `
          <div class="announcement-bar">
            <span>${escapeHtml(settings.announcement)}</span>
          </div>
        ` : ''}

        <header class="topbar">
          <div class="topbar-inner">
            <div class="topbar-left">
              <div class="brand-lockup">
                <div>
                  <div class="brand-name" style="font-size:1.22rem;">${escapeHtml(settings.pageName)}</div>
                  ${settings.institutionName && settings.institutionName.trim() !== settings.pageName.trim()
                    ? `<div class="brand-sub">${escapeHtml(settings.institutionName)}</div>`
                    : ''}
                </div>
              </div>
              <span class="domain-pill">
                <span class="domain-dot"></span>
                ${escapeHtml(settings.customDomain)}
              </span>
            </div>

            <div class="topbar-right">
              <span class="role-pill ${isAdmin ? 'role-pill-admin' : 'role-pill-user'}">
                ${isAdmin ? 'Admin Console' : 'Student Portal'}
              </span>
              <button type="button" class="user-chip" data-action="open-profile" title="Edit profile" style="border:1px solid rgba(244,237,224,0.22); cursor:pointer;">
                <div class="user-avatar">${escapeHtml(initials(user.name))}</div>
                <div class="user-meta" style="text-align:left;">
                  <strong>${escapeHtml(user.name)}</strong>
                  <span>${escapeHtml(user.studentId || user.email)}</span>
                </div>
              </button>
              <button type="button" class="btn btn-outline-cream btn-sm" data-action="logout">Sign Out</button>
            </div>
          </div>
        </header>

        <nav class="subnav" aria-label="Primary navigation">
          <div class="subnav-inner">
            <div class="nav-tabs">${navTabsHtml}</div>
            ${isAdmin ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-create-event">+ Add Event</button>` : ''}
          </div>
        </nav>

        <main class="main-container">${mainHtml}</main>

        <footer class="site-footer">
          <div class="footer-inner">
            <div>
              <strong>${escapeHtml(settings.pageName)}</strong>${settings.institutionName && settings.institutionName.trim() !== settings.pageName.trim() ? ` · ${escapeHtml(settings.institutionName)}` : ''}
            </div>
            <div class="footer-links">
              <span>Domain: <strong>${escapeHtml(settings.customDomain)}</strong></span>
              <span>Database: <strong>${escapeHtml(runtime.databaseEngine)}</strong></span>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  function render() {
    updateDocumentTitle();
    const root = document.getElementById('app');
    const user = getCurrentUser();

    // Preserve active input focus if typing in search box
    const activeId = document.activeElement?.id || '';
    const selectionStart = document.activeElement?.selectionStart;

    root.innerHTML = user ? renderPortal(user) : renderAuthPage();

    if (!user && runtime.authMode === 'login' && runtime.googleClientId) {
      mountGoogleSignInButton();
    }

    if (activeId && ['user-event-search', 'admin-event-search', 'roster-search', 'admin-user-search'].includes(activeId)) {
      const el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (typeof selectionStart === 'number') {
          el.setSelectionRange(selectionStart, selectionStart);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Event Delegation
     ------------------------------------------------------------------------ */
  document.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) {
      if (e.target.id === 'modal-root') closeModal();
      return;
    }

    const action = target.dataset.action;

    switch (action) {
      case 'close-modal':
        closeModal();
        render();
        break;

      case 'switch-auth-mode':
        runtime.authMode = target.dataset.mode;
        runtime.authError = '';
        render();
        break;

      case 'select-login-role':
        runtime.loginRoleChoice = target.dataset.role;
        runtime.authError = '';
        render();
        break;

      case 'logout':
        await clearServerSession();
        await refreshFromServer().catch(() => {});
        runtime.authError = '';
        closeModal();
        showToast('Signed out.');
        render();
        break;

      case 'kick-session': {
        const sid = target.dataset.sessionId;
        if (sid) {
          try {
            await apiJson(`/api/sessions/${encodeURIComponent(sid)}`, { method: 'DELETE' });
            await refreshFromServer();
            showToast('Session signed out in real time.');
            render();
          } catch (err) {
            showToast(err.message, true);
          }
        }
        break;
      }

      case 'switch-user-tab':
        runtime.userTab = target.dataset.tab;
        render();
        break;

      case 'switch-admin-tab':
        runtime.adminTab = target.dataset.tab;
        render();
        break;

      case 'reset-user-filters':
        runtime.searchQuery = '';
        runtime.categoryFilter = 'All';
        runtime.availabilityFilter = 'All';
        render();
        break;

      case 'view-event':
        openEventDetailModal(target.dataset.eventId);
        break;

      case 'register-event':
        await handleRegisterEvent(target.dataset.eventId);
        if (document.getElementById('modal-root').classList.contains('open')) {
          openEventDetailModal(target.dataset.eventId);
        }
        break;

      case 'cancel-registration':
        await handleCancelRegistration(target.dataset.eventId);
        closeModal();
        break;

      case 'open-pass':
        openPassModal(target.dataset.eventId);
        break;

      case 'download-qr': {
        const user = getCurrentUser();
        const evt = runtime.db.events.find((ev) => ev.id === target.dataset.eventId);
        const reg = user && evt ? getUserRegistration(evt.id, user.id) : null;
        if (user && evt && reg && window.CampusQR) {
          const qrPayload = buildQrPayload(evt, reg);
          window.CampusQR.downloadPng(qrPayload, `${reg.passCode}-qr-ticket.png`);
          showToast('QR code PNG downloaded.');
        }
        break;
      }

      case 'open-create-event':
        openEventFormModal(null);
        break;

      case 'edit-event':
        openEventFormModal(target.dataset.eventId);
        break;

      case 'delete-event':
        openDeleteConfirmModal(target.dataset.eventId);
        break;

      case 'confirm-delete-event':
        await handleDeleteEvent(target.dataset.eventId);
        break;

      case 'toggle-event-status': {
        const evt = runtime.db.events.find((ev) => ev.id === target.dataset.eventId);
        if (evt) {
          const nextStatus = evt.status === 'Open' ? 'Closed' : 'Open';
          try {
            await apiJson(`/api/events/${encodeURIComponent(evt.id)}/status`, {
              method: 'PATCH',
              body: JSON.stringify({ status: nextStatus })
            });
            await refreshFromServer();
            showToast(`"${evt.title}" marked as ${nextStatus}.`);
            render();
          } catch (err) {
            showToast(err.message, true);
          }
        }
        break;
      }

      case 'inspect-roster':
        runtime.selectedRosterEventId = target.dataset.eventId;
        runtime.adminTab = 'participants';
        runtime.rosterSearch = '';
        render();
        break;

      case 'select-roster-event':
        runtime.selectedRosterEventId = target.dataset.eventId;
        render();
        break;

      case 'open-add-participant':
        openAddParticipantModal(target.dataset.eventId);
        break;

      case 'open-qr-scanner':
        openCameraScannerModal(target.dataset.eventId || null);
        break;

      case 'export-roster':
        exportRosterCsv(target.dataset.eventId);
        break;

      case 'toggle-checkin':
        await handleToggleCheckIn(target.dataset.regId);
        break;

      case 'remove-registration':
        await handleRemoveRegistration(target.dataset.regId);
        break;

      case 'open-create-user':
        openCreateUserModal();
        break;

      case 'open-profile': {
        const u = getCurrentUser();
        if (u) openEditProfileModal(u);
        break;
      }

      case 'toggle-user-role': {
        const u = runtime.db.users.find((usr) => usr.id === target.dataset.userId);
        if (!u) break;
        try {
          const updated = await apiJson(`/api/users/${encodeURIComponent(u.id)}/role`, { method: 'PATCH' });
          await refreshFromServer();
          showToast(`${updated.name} is now ${updated.role === 'admin' ? 'an Administrator' : 'a Student'}.`);
          render();
        } catch (err) {
          showToast(err.message, true);
        }
        break;
      }

      case 'toggle-user-active': {
        const u = runtime.db.users.find((usr) => usr.id === target.dataset.userId);
        if (!u) break;
        try {
          const updated = await apiJson(`/api/users/${encodeURIComponent(u.id)}/active`, { method: 'PATCH' });
          await refreshFromServer();
          showToast(`${updated.name} account ${updated.active ? 'activated' : 'suspended'}.`);
          render();
        } catch (err) {
          showToast(err.message, true);
        }
        break;
      }

      case 'delete-user': {
        const u = runtime.db.users.find((usr) => usr.id === target.dataset.userId);
        if (!u) break;
        try {
          await apiJson(`/api/users/${encodeURIComponent(u.id)}`, { method: 'DELETE' });
          await refreshFromServer();
          showToast(`Deleted account for ${u.name}.`);
          render();
        } catch (err) {
          showToast(err.message, true);
        }
        break;
      }

      case 'reset-demo-data':
        openModal('Reset Sample Data', `
          <p style="margin:0;">Restore all events, users, registrations, and portal settings back to the default sample dataset?</p>
        `, `
          <button type="button" class="btn btn-outline" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-danger" data-action="confirm-reset-demo">Reset Data</button>
        `);
        break;

      case 'confirm-reset-demo': {
        try {
          await apiJson('/api/admin/reset-seed', { method: 'POST' });
          writeTabSession(null, null);
          await refreshFromServer();
          closeModal();
          showToast('Sample campus data restored. Please sign in.');
          render();
        } catch (err) {
          showToast(err.message, true);
        }
        break;
      }
    }
  });

  document.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'user-event-search') {
      runtime.searchQuery = e.target.value;
      render();
    } else if (id === 'admin-event-search') {
      runtime.adminEventSearch = e.target.value;
      render();
    } else if (id === 'roster-search') {
      runtime.rosterSearch = e.target.value;
      render();
    } else if (id === 'admin-user-search') {
      runtime.userSearch = e.target.value;
      render();
    }
  });

  document.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'user-category-filter') {
      runtime.categoryFilter = e.target.value;
      render();
    } else if (id === 'user-availability-filter') {
      runtime.availabilityFilter = e.target.value;
      render();
    } else if (id === 'user-sort-select') {
      runtime.sortBy = e.target.value;
      render();
    }
  });

  document.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);

    if (form.id === 'login-form') {
      const email = String(fd.get('email') || '').trim().toLowerCase();
      const password = String(fd.get('password') || '');
      try {
        const auth = await apiJson('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password, roleChoice: runtime.loginRoleChoice })
        });
        writeTabSession(auth.user.id, auth.sessionId);
        await refreshFromServer();
        runtime.authError = '';
        runtime.userTab = 'events';
        runtime.adminTab = 'overview';
        showToast(`Welcome, ${auth.user.name}!`);
        render();
        await processPendingCheckIn();
      } catch (err) {
        runtime.authError = err.message;
        render();
      }
      return;
    }

    if (form.id === 'signup-form') {
      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim().toLowerCase(),
        studentId: String(fd.get('studentId') || '').trim(),
        department: String(fd.get('department') || '').trim(),
        password: String(fd.get('password') || '')
      };
      try {
        const auth = await apiJson('/api/auth/signup', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        writeTabSession(auth.user.id, auth.sessionId);
        await refreshFromServer();
        runtime.authError = '';
        runtime.userTab = 'events';
        showToast(`Account created! Welcome to ${runtime.db.settings.pageName}.`);
        render();
      } catch (err) {
        runtime.authError = err.message;
        render();
      }
      return;
    }

    if (form.id === 'event-form') {
      const eventId = form.dataset.eventId;
      const payload = {
        title: String(fd.get('title') || '').trim(),
        category: String(fd.get('category') || CATEGORIES[0]),
        status: String(fd.get('status') || 'Open'),
        date: String(fd.get('date') || ''),
        capacity: Math.max(1, Number(fd.get('capacity') || 50)),
        startTime: String(fd.get('startTime') || ''),
        endTime: String(fd.get('endTime') || ''),
        venue: String(fd.get('venue') || '').trim(),
        organizer: String(fd.get('organizer') || '').trim(),
        description: String(fd.get('description') || '').trim(),
        highlights: String(fd.get('highlights') || '').trim(),
        featured: fd.get('featured') === 'on',
        passPrefix: 'VITAP'
      };

      try {
        const saved = eventId
          ? await apiJson(`/api/events/${encodeURIComponent(eventId)}`, { method: 'PUT', body: JSON.stringify(payload) })
          : await apiJson('/api/events', { method: 'POST', body: JSON.stringify(payload) });
        await refreshFromServer();
        if (!eventId && saved?.id) runtime.selectedRosterEventId = saved.id;
        closeModal();
        showToast(eventId ? `Updated "${saved.title}".` : `Published "${saved.title}".`);
        render();
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }

    if (form.id === 'add-participant-form') {
      const eventId = form.dataset.eventId;
      const userId = String(fd.get('userId') || '');
      const checkedIn = fd.get('checkedIn') === 'on';
      if (!userId) return;

      try {
        await apiJson(`/api/events/${encodeURIComponent(eventId)}/register`, {
          method: 'POST',
          body: JSON.stringify({ userId, checkedIn, adminOverride: true })
        });
        await refreshFromServer();
        closeModal();
        showToast('Participant added to event roster.');
        render();
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }

    if (form.id === 'create-user-form') {
      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim().toLowerCase(),
        password: String(fd.get('password') || 'campus123'),
        role: String(fd.get('role') || 'user') === 'admin' ? 'admin' : 'user',
        studentId: String(fd.get('studentId') || '').trim(),
        department: String(fd.get('department') || '').trim()
      };
      try {
        const created = await apiJson('/api/users', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        await refreshFromServer();
        closeModal();
        showToast(`Created account for ${created.name}.`);
        render();
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }

    if (form.id === 'settings-form') {
      const payload = {
        pageName: String(fd.get('pageName') || '').trim() || 'VIT AP',
        customDomain: String(fd.get('customDomain') || '').trim().toLowerCase() || 'events.vitap.ac.in',
        institutionName: String(fd.get('institutionName') || '').trim() || 'VIT AP',
        tagline: String(fd.get('tagline') || '').trim() || 'Official Campus Events Portal',
        announcement: String(fd.get('announcement') || '').trim()
      };
      try {
        await apiJson('/api/settings', {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        await refreshFromServer();
        showToast('Portal name and custom domain updated!');
        render();
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }

    if (form.id === 'profile-form') {
      const payload = {
        name: String(fd.get('name') || '').trim(),
        studentId: String(fd.get('studentId') || '').trim(),
        department: String(fd.get('department') || '').trim()
      };
      try {
        await apiJson('/api/auth/profile', {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        await refreshFromServer();
        closeModal();
        showToast('Campus profile updated!');
        render();
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }

    if (form.id === 'qr-checkin-form' || form.id === 'scanner-manual-form') {
      const eventId = form.dataset.eventId;
      const code = String(fd.get('code') || '').trim();
      if (!code) return;
      try {
        const endpoint = eventId
          ? `/api/events/${encodeURIComponent(eventId)}/checkin-by-code`
          : '/api/registrations/checkin-by-code';
        const res = await apiJson(endpoint, {
          method: 'POST',
          body: JSON.stringify({ code })
        });
        await refreshFromServer();
        form.reset();
        playScanChime();
        const msg = res.alreadyCheckedIn
          ? `${res.userName} (${res.studentId}) is already checked in.`
          : `Marked Present: ${res.userName} (${res.studentId})!`;
        const statusEl = document.getElementById('qr-scan-status');
        if (statusEl) {
          statusEl.className = 'qr-scan-status success';
          statusEl.textContent = msg;
        }
        showToast(msg);
        if (form.id === 'qr-checkin-form') render();
      } catch (err) {
        const statusEl = document.getElementById('qr-scan-status');
        if (statusEl) {
          statusEl.className = 'qr-scan-status error';
          statusEl.textContent = err.message;
        }
        showToast(err.message, true);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  (async function init() {
    const params = new URLSearchParams(window.location.search);
    const qrCodeParam = params.get('code');
    if (qrCodeParam) {
      runtime.pendingCheckInCode = qrCodeParam.trim();
      window.history.replaceState({}, '', '/');
    }
    await loadInitialState();
    if (runtime.pendingCheckInCode && !getCurrentUser()) {
      runtime.loginRoleChoice = 'admin';
      runtime.authError = `Sign in as Campus Admin to mark QR ticket "${runtime.pendingCheckInCode}" as Present.`;
    }
    render();
    startRealtimeSync();
    await processPendingCheckIn();
  })();
})();
