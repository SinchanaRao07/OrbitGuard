
import { useEffect, useMemo, useState } from 'react';

import {
  Activity,
  AlertTriangle,
  Bell,
  Bot,
  ChevronDown,
  CircleHelp,
  Command,
  Database,
  Gauge,
  Globe2,
  LogOut,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  Radio,
  Radar,
  Satellite,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wifi,
  X
} from 'lucide-react';

import { alerts, objects } from './data';
import OrbitScene from './OrbitScene';
import AuthPage from './pages/AuthPage';
import { useAuth } from './context/AuthContext';

import {
  createMission,
  getMissions,
  updateMission,
  deleteMission,
  type MissionConfig
} from './services/databaseService';

type Page =
  | 'Overview'
  | 'Orbital Map'
  | 'Conjunction Alerts'
  | 'AI Assistant'
  | 'Sensor Network'
  | 'Mission Configurations';

const nav: { label: Page; icon: typeof Globe2 }[] = [
  { label: 'Overview', icon: Gauge },
  { label: 'Orbital Map', icon: Globe2 },
  { label: 'Conjunction Alerts', icon: AlertTriangle },
  { label: 'AI Assistant', icon: Bot },
  { label: 'Sensor Network', icon: Radar },
  { label: 'Mission Configurations', icon: Database }
];

const subtitles: Record<Page, string> = {
  Overview:
    'Monitor orbital activity, assess conjunction risks, and coordinate simulated response decisions.',
  'Orbital Map':
    'Explore simulated satellites and orbital debris in three dimensions.',
  'Conjunction Alerts':
    'Review simulated close-approach events and prioritise responses.',
  'AI Assistant':
    'Ask the decision-support assistant about alerts and response options.',
  'Sensor Network':
    'Track the health, latency and coverage of the simulated sensor nodes.',
  'Mission Configurations':
    'Create, manage and securely store your mission configurations.'
};

type Sensor = {
  id: string;
  name: string;
  kind: 'GROUND' | 'SPACECRAFT';
  signal: number;
  latency: number;
  tracked: number;
};

const sensorSeed: Sensor[] = [
  {
    id: 'NODE-01',
    name: 'LEO optical array',
    kind: 'GROUND',
    signal: 96,
    latency: 42,
    tracked: 5120
  },
  {
    id: 'NODE-02',
    name: 'Radar station Alpha',
    kind: 'GROUND',
    signal: 88,
    latency: 58,
    tracked: 4310
  },
  {
    id: 'NODE-03',
    name: 'Onboard proximity sensor',
    kind: 'SPACECRAFT',
    signal: 99,
    latency: 18,
    tracked: 12
  },
  {
    id: 'NODE-04',
    name: 'Ground relay network',
    kind: 'GROUND',
    signal: 92,
    latency: 35,
    tracked: 0
  }
];

const sensorState = (v: number) =>
  v >= 90 ? 'online' : v >= 75 ? 'degraded' : 'offline';

function App() {
  const { user, loading, logout } = useAuth();

  const [page, setPage] = useState<Page>('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState('All objects');
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [apiMode, setApiMode] = useState<ApiMode>('unknown');
  const [sensors, setSensors] = useState<Sensor[]>(sensorSeed);

  // Firebase mission states
  const [missions, setMissions] = useState<MissionConfig[]>([]);
  const [missionsLoading, setMissionsLoading] = useState(false);
  const [missionError, setMissionError] = useState('');
  const [savingMission, setSavingMission] = useState(false);

  const [editingMissionId, setEditingMissionId] =
    useState<string | null>(null);

  const [missionForm, setMissionForm] = useState({
    name: '',
    satellite: '',
    orbit: 'LEO',
    riskLevel: 'Low'
  });

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello, Commander. I am your orbital decision-support assistant. I can explain detected conjunctions and outline simulated response options. What would you like to review?'
    }
  ]);

  const filtered = useMemo(
    () =>
      objects.filter(
        o => filter === 'All objects' || o.kind === filter
      ),
    [filter]
  );

  // Simulated sensor updates
  useEffect(() => {
    const t = setInterval(() => {
      setSensors(list =>
        list.map(s => ({
          ...s,
          signal: Math.max(
            60,
            Math.min(100, s.signal + Math.round(Math.random() * 4 - 2))
          ),
          latency: Math.max(
            10,
            s.latency + Math.round(Math.random() * 6 - 3)
          )
        }))
      );
    }, 3000);

    return () => clearInterval(t);
  }, []);

  // READ: Load missions belonging to the logged-in user
  useEffect(() => {
    if (!user) return;

    let active = true;

    const loadMissions = async () => {
      setMissionsLoading(true);
      setMissionError('');

      try {
        const data = await getMissions(user.uid);

        if (active) {
          setMissions(data);
        }
      } catch (error) {
        console.error('Could not load missions:', error);

        if (active) {
          setMissionError(
            'Unable to load missions. Please try again.'
          );
        }
      } finally {
        if (active) {
          setMissionsLoading(false);
        }
      }
    };

    loadMissions();

    return () => {
      active = false;
    };
  }, [user]);

  const onlineCount = sensors.filter(
    s => sensorState(s.signal) === 'online'
  ).length;

  const avgSignal = Math.round(
    sensors.reduce((a, s) => a + s.signal, 0) / sensors.length
  );

  const avgLatency = Math.round(
    sensors.reduce((a, s) => a + s.latency, 0) / sensors.length
  );

  // Demo AI assistant response
  const send = () => {
    if (!question.trim()) return;

  const send = async () => {
    const q = question.trim();

    setMessages(m => [
      ...m,
      { role: 'user', text: q },
      {
        role: 'assistant',
        text: 'Demo response: I would first verify the latest orbit data and uncertainty, assess the time to closest approach, and compare safe maneuver options. This prototype does not issue real spacecraft commands.'
      }
    ]);

    setQuestion('');
  };

  // Authentication logout
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
      alert('Logout failed. Please try again.');
    }
  };

  // CREATE and UPDATE mission
  const handleSaveMission = async () => {
    if (!user) return;

    if (
      !missionForm.name.trim() ||
      !missionForm.satellite.trim()
    ) {
      setMissionError(
        'Please enter a mission name and satellite name.'
      );
      return;
    }

    setSavingMission(true);
    setMissionError('');

    try {
      if (editingMissionId) {
        await updateMission(
          user.uid,
          editingMissionId,
          missionForm
        );

        setMissions(current =>
          current.map(mission =>
            mission.id === editingMissionId
              ? { ...mission, ...missionForm }
              : mission
          )
        );
      } else {
        const id = await createMission(
          user.uid,
          missionForm
        );

        if (id) {
          setMissions(current => [
            ...current,
            {
              id,
              ...missionForm,
              createdAt: Date.now()
            }
          ]);
        } else {
          throw new Error('Could not create mission ID.');
        }
      }

      setMissionForm({
        name: '',
        satellite: '',
        orbit: 'LEO',
        riskLevel: 'Low'
      });

      setEditingMissionId(null);
    } catch (error) {
      console.error('Could not save mission:', error);

      setMissionError(
        'Unable to save mission. Please try again.'
      );
    } finally {
      setSavingMission(false);
    }
  };

  // EDIT mission
  const handleEditMission = (mission: MissionConfig) => {
    if (!mission.id) return;

    setMissionForm({
      name: mission.name,
      satellite: mission.satellite,
      orbit: mission.orbit,
      riskLevel: mission.riskLevel
    });

    setEditingMissionId(mission.id);
    setMissionError('');
  };

  // DELETE mission
  const handleDeleteMission = async (missionId: string) => {
    if (!user) return;

    if (!window.confirm('Delete this mission configuration?')) {
      return;
    }

    setMissionError('');

    try {
      await deleteMission(user.uid, missionId);

      setMissions(current =>
        current.filter(mission => mission.id !== missionId)
      );

      if (editingMissionId === missionId) {
        setEditingMissionId(null);

        setMissionForm({
          name: '',
          satellite: '',
          orbit: 'LEO',
          riskLevel: 'Low'
        });
      }
    } catch (error) {
      console.error('Could not delete mission:', error);

      setMissionError(
        'Unable to delete mission. Please try again.'
      );
    }
  };

  // Firebase loading screen
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
        <p>Connecting to OrbitGuard...</p>
      </div>
    );
  }

  // Authentication protection
  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="app-shell">

      {mobileOpen && (
        <button
          className="scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* SIDEBAR */}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>

        <div className="brand">
          <div className="brand-mark">
            <Command size={21} />
          </div>

          <div>
            <b>ORBITGUARD</b>
            <span>MISSION CONTROL</span>
          </div>

          <button
            className="icon-btn mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <span className="workspace-dot" />

          <div>
            <b>LEO OPERATIONS</b>
            <small>Simulation environment</small>
          </div>

          <ChevronDown size={15} />
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {nav.map(item => (
            <button
              key={item.label}
              className={`nav-item ${
                page === item.label ? 'active' : ''
              }`}
              onClick={() => {
                setPage(item.label);
                setMobileOpen(false);
              }}
            >
              <item.icon size={17} />

              <span>{item.label}</span>

              {item.label === 'Conjunction Alerts' && (
                <em>{alerts.length}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="system-card">
            <div className="system-top">
              <span className="pulse" />
              <b>SYSTEM NOMINAL</b>
            </div>

            <p>All simulated services operational.</p>

            <div className="system-line">
              <span>API connection</span>
              <strong>{modeBadge[apiMode]}</strong>
            </div>
          </div>

          <button
            className="nav-item"
            onClick={() =>
              alert('Settings panel is coming soon.')
            }
          >
            <Settings size={17} />
            Settings
          </button>

          <button
            className="nav-item"
            onClick={() =>
              alert('OrbitGuard documentation is coming soon.')
            }
          >
            <CircleHelp size={17} />
            Documentation
          </button>

          {/* FIREBASE USER PROFILE */}

          <div className="profile">

            <div className="avatar">
              {(user.displayName || user.email || 'OC')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="profile-details">
              <b>
                {user.displayName || 'Operations Crew'}
              </b>

              <small>
                {user.email || 'Authenticated user'}
              </small>
            </div>

            <button
              className="icon-btn logout-btn"
              title="Logout"
              aria-label="Logout"
              onClick={handleLogout}
            >
              <LogOut size={17} />
            </button>

          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="top-left">

            <button
              className="icon-btn menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>

            <span className="crumb">Workspace</span>
            <span className="slash">/</span>
            <b>{page}</b>

          </div>

          <div className="top-actions">

            <div className="live-pill">
              <span className="pulse" />
              LIVE SIMULATION
            </div>

            <button
              className="icon-btn"
              title="Search"
              onClick={() =>
                alert('Search functionality is coming soon.')
              }
            >
              <Search size={18} />
            </button>

            <button
              className="icon-btn notification"
              title="Notifications"
              onClick={() =>
                setPage('Conjunction Alerts')
              }
            >
              <Bell size={18} />
              <i />
            </button>

            <div className="top-avatar">
              {(user.displayName || user.email || 'OC')
                .charAt(0)
                .toUpperCase()}
            </div>

          </div>
        </header>

        <div className="content">

          {/* PAGE HEADING */}

          <div className="page-heading">

            <div>
              <div className="eyebrow">
                <span />
                ORBITAL SAFETY INTELLIGENCE
                <span className="eyebrow-line" />
              </div>

              <h1>
                {page === 'Overview' ? 'Mission overview' : page}
              </h1>

              <p>{subtitles[page]}</p>
            </div>

            <div className="heading-actions">

              <button
                className="btn-secondary"
                onClick={() =>
                  alert('View configuration is coming soon.')
                }
              >
                <SlidersHorizontal size={15} />
                Configure view
              </button>

              <button
                className="btn-primary"
                onClick={() => setPage('AI Assistant')}
              >
                <Sparkles size={15} />
                Open AI assistant
              </button>

            </div>
          </div>

          {/* MISSION OVERVIEW */}

          {page === 'Overview' && <>

            <section className="mission-banner">

              <div className="mission-banner-main">

                <div className="mission-label">
                  <span className="pulse" />
                  MISSION CONTROL STATUS
                </div>

                <h2>
                  Orbital environment is being monitored.
                </h2>

                <p>
                  Monitor simulated orbital activity and review
                  potential collision risks.
                </p>

              </div>

              <div className="mission-state">

                <ShieldCheck size={22} />

                <div>
                  <strong>OPERATIONAL</strong>
                  <span>Simulation status</span>
                </div>

              </div>

            </section>

            {/* STATISTICS */}

            <div className="metrics">

              <Metric
                icon={Satellite}
                label="TRACKED OBJECTS"
                value="12,842"
                change="+2.4%"
                note="vs. previous 24h"
                color="blue"
              />

              <Metric
                icon={AlertTriangle}
                label="ACTIVE CONJUNCTIONS"
                value={String(alerts.length).padStart(2, '0')}
                change="1 high priority"
                note="requiring attention"
                color="orange"
              />

              <Metric
                icon={ShieldCheck}
                label="SYSTEM READINESS"
                value="98.6%"
                change="Optimal"
                note="simulated sensor health"
                color="green"
              />

              <Metric
                icon={Activity}
                label="DATA LATENCY"
                value="1.24s"
                change="−0.18s"
                note="average update delay"
                color="purple"
              />

            </div>

            {/* DASHBOARD GRID */}

            <div className="dashboard-grid">

              {/* ORBITAL VISUALIZATION */}

              <section className="panel orbit-panel">

                <div className="panel-head">

                  <div>
                    <div className="panel-kicker">
                      SIMULATED TRACKING
                    </div>
                    <h2>Orbital environment</h2>
                  </div>

                  <button className="small-select">
                    <span className="pulse" />
                    Demo data
                    <ChevronDown size={13} />
                  </button>

                </div>

                <OrbitScene compact />

                <div className="orbit-footer">
                  <span>
                    <span className="pulse" />
                    SIMULATION ACTIVE
                  </span>

                  <button onClick={() => setPage('Orbital Map')}>
                    Explore orbital map <span>↗</span>
                  </button>
                </div>

              </section>

              {/* CONJUNCTION ALERTS */}

              <section className="panel alert-panel">

                <div className="panel-head">

                  <div>
                    <div className="panel-kicker">
                      THREAT ASSESSMENT
                    </div>
                    <h2>
                      Conjunction alerts{' '}
                      <span className="count">
                        {String(alerts.length).padStart(2, '0')}
                      </span>
                    </h2>
                  </div>

                  <button
                    className="text-link"
                    onClick={() => setPage('Conjunction Alerts')}
                  >
                    View all ↗
                  </button>

                </div>

                <div className="alert-list">

                  {alerts.map(a => (
                    <div className="alert-row" key={a.id}>

                      <div className={`risk-icon ${a.risk.toLowerCase()}`}>
                        <AlertTriangle size={16} />
                      </div>

                      <div className="alert-info">
                        <b>{a.object}</b>
                        <span>{a.id} · TCA {a.window}</span>
                      </div>

                      <div className="alert-meta">
                        <strong>{a.approach}</strong>
                        <span className={`risk-text ${a.risk.toLowerCase()}`}>
                          {a.risk} risk
                        </span>
                      </div>

                    </div>
                  ))}

                </div>

                <button
                  className="full-link"
                  onClick={() => setPage('Conjunction Alerts')}
                >
                  Open conjunction center <span>→</span>
                </button>

              </section>

              {/* TRACKED OBJECTS */}

              <section className="panel objects-panel">

                <div className="panel-head">

                  <div>
                    <div className="panel-kicker">CATALOGUE</div>
                    <h2>Tracked objects</h2>
                  </div>

                  <button
                    className="small-select"
                    onClick={() =>
                      setFilter(
                        filter === 'All objects'
                          ? 'Debris'
                          : 'All objects'
                      )
                    }
                  >
                    {filter}
                    <ChevronDown size={13} />
                  </button>

                </div>

                <div className="table-wrap">

                  <table>
                    <thead>
                      <tr>
                        <th>OBJECT</th>
                        <th>TYPE</th>
                        <th>ALTITUDE</th>
                        <th>RISK</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filtered.slice(0, 5).map(o => (
                        <tr key={o.id}>

                          <td>
                            <b>{o.name}</b>
                            <small>{o.id}</small>
                          </td>

                          <td>
                            <span className={`type-tag ${o.kind.toLowerCase()}`}>
                              {o.kind}
                            </span>
                          </td>

                          <td>{o.altitude} km</td>

                          <td>
                            <span className={`risk-dot ${o.risk.toLowerCase()}`} />
                            <span className="table-risk">{o.risk}</span>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>

                </div>

              </section>

              {/* AI ASSISTANT */}

              <section className="panel assistant-panel">

                <div className="panel-head">

                  <div>
                    <div className="panel-kicker">
                      DECISION SUPPORT
                    </div>

                    <h2>
                      <span className="ai-icon">
                        <Bot size={17} />
                      </span>
                      OrbitGuard AI
                    </h2>
                  </div>

                  <span className="beta-tag">BETA</span>

                </div>

                <div className="assistant-intro">

                  <div className="assistant-orb">
                    <Sparkles size={21} />
                  </div>

                  <div>
                    <b>Intelligence at your service.</b>

                    <p>
                      Ask about conjunction events, risk levels,
                      or simulated emergency procedures.
                    </p>
                  </div>

                </div>

                <div className="suggestions">

                  <button
                    onClick={() => {
                      setPage('AI Assistant');
                      setQuestion('Explain the high-risk conjunction');
                    }}
                  >
                    Explain high-risk alert <span>↗</span>
                  </button>

                  <button
                    onClick={() => {
                      setPage('AI Assistant');
                      setQuestion('What are the response options?');
                    }}
                  >
                    Review response options <span>↗</span>
                  </button>

                </div>

                <button
                  className="chat-launch"
                  onClick={() => setPage('AI Assistant')}
                >
                  <MessageSquare size={15} />
                  Start a conversation
                  <span>→</span>
                </button>

              </section>

            </div>

            {/* MONITORING ACTIVITY */}

            <section className="mission-activity">

              <div className="activity-heading">

                <div>
                  <div className="panel-kicker">
                    MISSION OPERATIONS
                  </div>
                  <h2>Monitoring activity</h2>
                </div>

                <span className="activity-tag">
                  DEMO TELEMETRY
                </span>

              </div>

              <div className="activity-grid">

                <div
                  className="activity-card clickable"
                  onClick={() => setPage('Orbital Map')}
                >

                  <div className="activity-icon blue">
                    <Satellite size={19} />
                  </div>

                  <div className="activity-copy">
                    <span>ORBITAL SURVEILLANCE</span>
                    <strong>Tracking active</strong>
                    <small>Simulated object catalogue</small>
                  </div>

                  <span className="activity-status">ONLINE</span>

                </div>

                <div
                  className="activity-card clickable"
                  onClick={() => setPage('Conjunction Alerts')}
                >

                  <div className="activity-icon orange">
                    <AlertTriangle size={19} />
                  </div>

                  <div className="activity-copy">
                    <span>COLLISION ASSESSMENT</span>
                    <strong>{alerts.length} events detected</strong>
                    <small>Review conjunction alerts</small>
                  </div>

                  <span className="activity-status warning">
                    REVIEW
                  </span>

                </div>

                <div
                  className="activity-card clickable"
                  onClick={() => setPage('Sensor Network')}
                >

                  <div className="activity-icon green">
                    <Wifi size={19} />
                  </div>

                  <div className="activity-copy">
                    <span>SENSOR NETWORK</span>
                    <strong>{onlineCount} nodes online</strong>
                    <small>Simulated sensor telemetry</small>
                  </div>

                  <span
                    className={`activity-status ${
                      onlineCount < sensors.length ? 'warning' : ''
                    }`}
                  >
                    {onlineCount < sensors.length ? 'DEGRADED' : 'ONLINE'}
                  </span>

                </div>

              </div>

            </section>

            <div className="bottom-status">

              <div>
                <span className="pulse" />
                ALL SYSTEMS OPERATIONAL
              </div>

              <span>Last simulated update: just now</span>
              <span>Data source: DEMO ORBITAL CATALOGUE</span>

            </div>

          </>}

          {/* 3D ORBITAL MAP */}

          {page === 'Orbital Map' && (
            <>
              <OrbitScene />

              <section className="panel detail-page">

                <div className="panel-head">

                  <div>
                    <div className="panel-kicker">
                      OBJECT CATALOGUE
                    </div>
                    <h2>Tracked orbital objects</h2>
                  </div>

                  <select
                    className="filter-select"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                  >
                    <option>All objects</option>
                    <option>Satellite</option>
                    <option>Debris</option>
                  </select>

                </div>

                <div className="object-grid">

                  {filtered.map(o => (
                    <div className="object-card" key={o.id}>

                      <div className="object-card-icon">
                        <Satellite size={20} />
                      </div>

                      <div>
                        <b>{o.name}</b>
                        <small>{o.id} · {o.kind}</small>
                      </div>

                      <span className={`risk-text ${o.risk.toLowerCase()}`}>
                        {o.risk}
                      </span>

                      <div className="object-stats">
                        <span>
                          Altitude
                          <b>{o.altitude} km</b>
                        </span>

                        <span>
                          Inclination
                          <b>{o.inclination}°</b>
                        </span>

                        <span>
                          Velocity
                          <b>{o.speed} km/s</b>
                        </span>
                      </div>

                    </div>
                  ))}

                </div>

              </section>
            </>
          )}

          {/* CONJUNCTION ALERTS */}

          {page === 'Conjunction Alerts' && (
            <section className="panel detail-page">

              <div className="panel-head">

                <div>
                  <div className="panel-kicker">
                    THREAT ASSESSMENT
                  </div>
                  <h2>Conjunction event queue</h2>
                </div>

                <span className="beta-tag">
                  SIMULATED DATA
                </span>

              </div>

              <div className="alert-detail-list">

                {alerts.map(a => (
                  <div className="alert-detail" key={a.id}>

                    <div className={`risk-icon ${a.risk.toLowerCase()}`}>
                      <AlertTriangle size={18} />
                    </div>

                    <div className="alert-info">
                      <b>{a.object}</b>

                      <span>
                        {a.id} · Time to closest approach: {a.window}
                      </span>

                      <small>
                        Estimated miss distance: {a.approach}
                      </small>
                    </div>

                    <span className={`risk-text ${a.risk.toLowerCase()}`}>
                      {a.risk} risk
                    </span>

                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setPage('AI Assistant');
                        setQuestion(
                          `Assess ${a.id} and explain safe response options`
                        );
                      }}
                    >
                      Assess with AI
                    </button>

                  </div>
                ))}

              </div>

            </section>
          )}

          {/* AI ASSISTANT */}

          {page === 'AI Assistant' && (
            <section className="panel chat-panel">

              <div className="chat-header">

                <div className="ai-icon large">
                  <Bot size={20} />
                </div>

                <div>
                  <h2>OrbitGuard AI assistant</h2>
                  <p>
                    <span className="pulse" />
                    Decision-support mode · {modeText[apiMode]}
                  </p>
                </div>

                <span className="beta-tag">BETA</span>

              </div>

              <div className="chat-messages">

                {messages.map((m, i) => (
                  <div className={`message ${m.role}`} key={i}>

                    <div className="message-avatar">
                      {m.role === 'assistant'
                        ? <Bot size={16} />
                        : <span>OC</span>}
                    </div>

                    <div>
                      <small>
                        {m.role === 'assistant'
                          ? 'ORBITGUARD AI'
                          : 'YOU'}
                      </small>

                      <p>{m.text}</p>
                    </div>

                  </div>
                ))}

                {sending && (
                  <div className="message assistant">
                    <div className="message-avatar">
                      <Bot size={16} />
                    </div>
                    <div>
                      <small>ORBITGUARD AI</small>
                      <p>Analysing…</p>
                    </div>
                  </div>
                )}

              </div>

              <div className="chat-compose">

                <input
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder="Ask about a conjunction or response procedure..."
                />

                <button
                  className="btn-primary"
                  onClick={send}
                  disabled={sending}
                >
                  <MessageSquare size={15} />
                  {sending ? 'Sending…' : 'Send'}
                </button>

              </div>

              <p className="safety-note">
                <ShieldCheck size={13} />
                Decision support only. Recommendations are simulated
                and require expert validation.
              </p>

            </section>
          )}

          {/* SENSOR NETWORK */}

          {page === 'Sensor Network' && (
            <section className="panel detail-page">

              <div className="panel-head">

                <div>
                  <div className="panel-kicker">TELEMETRY</div>
                  <h2>Simulated sensor network</h2>
                </div>

                <span className="live-pill">
                  <span className="pulse" />
                  SIMULATED
                </span>

              </div>

              <div className="sensor-summary">

                <div>
                  <span>NODES ONLINE</span>
                  <b>{onlineCount}/{sensors.length}</b>
                </div>

                <div>
                  <span>AVG SIGNAL</span>
                  <b>{avgSignal}%</b>
                </div>

                <div>
                  <span>AVG LATENCY</span>
                  <b>{avgLatency} ms</b>
                </div>

                <div>
                  <span>COVERAGE</span>
                  <b>Global LEO</b>
                </div>

              </div>

              <div className="sensor-grid">

                {sensors.map(s => {
                  const st = sensorState(s.signal);

                  return (
                    <div className={`sensor-card ${st}`} key={s.id}>

                      <div className="sensor-card-head">
                        <Radio size={19} />

                        <span className={`sensor-state ${st}`}>
                          ● {st.toUpperCase()}
                        </span>
                      </div>

                      <b>{s.name}</b>

                      <small>
                        {s.id} · {s.kind}
                      </small>

                      <div className="sensor-bar">
                        <i
                          className={st}
                          style={{ width: `${s.signal}%` }}
                        />
                      </div>

                      <div className="sensor-foot">
                        <span>Signal quality</span>
                        <b>{s.signal}%</b>
                      </div>

                      <div className="sensor-metrics">

                        <div>
                          <span>LATENCY</span>
                          <b>{s.latency} ms</b>
                        </div>

                        <div>
                          <span>OBJECTS TRACKED</span>
                          <b>{s.tracked.toLocaleString()}</b>
                        </div>

                        <div>
                          <span>LAST SYNC</span>
                          <b>just now</b>
                        </div>

                      </div>

                    </div>
                  );
                })}

              </div>

            </section>
          )}

          {/* FIREBASE MISSION CONFIGURATIONS */}

          {page === 'Mission Configurations' && (
            <section className="panel detail-page">

              <div className="panel-head">

                <div>
                  <div className="panel-kicker">
                    FIREBASE REALTIME DATABASE
                  </div>
                  <h2>Mission configurations</h2>
                </div>

                <span className="beta-tag">
                  USER-SPECIFIC STORAGE
                </span>

              </div>

              {/* MISSION FORM */}

              <div className="mission-form">

                <h3>
                  {editingMissionId
                    ? 'Edit mission'
                    : 'Create mission'}
                </h3>

                <label>Mission name</label>

                <input
                  value={missionForm.name}
                  placeholder="e.g. LEO Collision Monitoring"
                  onChange={e =>
                    setMissionForm({
                      ...missionForm,
                      name: e.target.value
                    })
                  }
                />

                <label>Satellite name</label>

                <input
                  value={missionForm.satellite}
                  placeholder="e.g. ORBITGUARD-01"
                  onChange={e =>
                    setMissionForm({
                      ...missionForm,
                      satellite: e.target.value
                    })
                  }
                />

                <label>Orbit type</label>

                <select
                  value={missionForm.orbit}
                  onChange={e =>
                    setMissionForm({
                      ...missionForm,
                      orbit: e.target.value
                    })
                  }
                >
                  <option value="LEO">LEO</option>
                  <option value="MEO">MEO</option>
                  <option value="GEO">GEO</option>
                  <option value="HEO">HEO</option>
                </select>

                <label>Risk level</label>

                <select
                  value={missionForm.riskLevel}
                  onChange={e =>
                    setMissionForm({
                      ...missionForm,
                      riskLevel: e.target.value
                    })
                  }
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                {missionError && (
                  <p className="mission-error">
                    {missionError}
                  </p>
                )}

                <div className="mission-form-actions">

                  <button
                    className="btn-primary"
                    onClick={handleSaveMission}
                    disabled={savingMission}
                  >
                    <Plus size={15} />

                    {savingMission
                      ? 'Saving...'
                      : editingMissionId
                        ? 'Update mission'
                        : 'Save mission'}
                  </button>

                  {editingMissionId && (
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setEditingMissionId(null);

                        setMissionForm({
                          name: '',
                          satellite: '',
                          orbit: 'LEO',
                          riskLevel: 'Low'
                        });

                        setMissionError('');
                      }}
                    >
                      Cancel
                    </button>
                  )}

                </div>

              </div>

              {/* SAVED MISSIONS */}

              <div className="mission-saved-section">

                <h3>Saved missions</h3>

                {missionsLoading && (
                  <p>Loading your missions...</p>
                )}

                {!missionsLoading && missions.length === 0 && (
                  <p className="mission-empty">
                    No saved missions yet. Create your first mission above.
                  </p>
                )}

                {missions.map(mission => (
                  <div
                    className="mission-saved-card"
                    key={mission.id}
                  >

                    <div>
                      <h3>{mission.name}</h3>

                      <p>
                        Satellite: {mission.satellite}
                      </p>

                      <p>
                        Orbit: {mission.orbit} · Risk: {mission.riskLevel}
                      </p>
                    </div>

                    <div className="mission-card-actions">

                      <button
                        className="icon-btn"
                        title="Edit mission"
                        onClick={() => handleEditMission(mission)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="icon-btn logout-btn"
                        title="Delete mission"
                        onClick={() =>
                          mission.id &&
                          handleDeleteMission(mission.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>
                ))}

              </div>

            </section>
          )}

        </div>
      </main>
    </div>
  );
}

/* METRIC CARD COMPONENT */

function Metric({
  icon: Icon,
  label,
  value,
  change,
  note,
  color
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  change: string;
  note: string;
  color: string;
}) {
  return (
    <div className="metric-card">

      <div className="metric-top">
        <span>{label}</span>

        <div className={`metric-icon ${color}`}>
          <Icon size={17} />
        </div>
      </div>

      <div className="metric-value">{value}</div>

      <div className="metric-foot">
        <b className={color}>{change}</b>
        <span>{note}</span>
      </div>

    </div>
  );
}

export default App;
