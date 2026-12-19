
import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Bot,
  ChevronDown,
  CircleHelp,
  Command,
  Crosshair,
  Gauge,
  Globe2,
  Menu,
  MessageSquare,
  Radio,
  Radar,
  Satellite,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wifi,
  X
} from 'lucide-react';

import { alerts, objects } from './data';

type Page =
  | 'Overview'
  | 'Orbital Map'
  | 'Conjunction Alerts'
  | 'AI Assistant'
  | 'Sensor Network';

const nav: { label: Page; icon: typeof Globe2 }[] = [
  { label: 'Overview', icon: Gauge },
  { label: 'Orbital Map', icon: Globe2 },
  { label: 'Conjunction Alerts', icon: AlertTriangle },
  { label: 'AI Assistant', icon: Bot },
  { label: 'Sensor Network', icon: Radar }
];

function App() {
  const [page, setPage] = useState<Page>('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState('All objects');
  const [question, setQuestion] = useState('');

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

  const send = () => {
    if (!question.trim()) return;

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

              {item.label === 'Conjunction Alerts' && <em>3</em>}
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
              <strong>DEMO</strong>
            </div>
          </div>

          <button className="nav-item">
            <Settings size={17} />
            Settings
          </button>

          <button className="nav-item">
            <CircleHelp size={17} />
            Documentation
          </button>

          <div className="profile">
            <div className="avatar">OC</div>

            <div>
              <b>Operations Crew</b>
              <small>Project workspace</small>
            </div>

            <ChevronDown size={15} />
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

            <button className="icon-btn">
              <Search size={18} />
            </button>

            <button className="icon-btn notification">
              <Bell size={18} />
              <i />
            </button>

            <div className="top-avatar">OC</div>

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

              <p>
                Monitor orbital activity, assess conjunction risks,
                and coordinate simulated response decisions.
              </p>
            </div>

            <div className="heading-actions">

              <button className="btn-secondary">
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

            {/* NEW MISSION STATUS BANNER */}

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
                value="03"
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
                    <div className="panel-kicker">LIVE TRACKING</div>
                    <h2>Orbital environment</h2>
                  </div>

                  <button className="small-select">
                    <span className="pulse" />
                    Live data
                    <ChevronDown size={13} />
                  </button>

                </div>

                <div className="orbit-visual">

                  <div className="orbit-grid" />

                  <div className="orbit-ring ring-one" />
                  <div className="orbit-ring ring-two" />
                  <div className="orbit-ring ring-three" />

                  <div className="earth">
                    <div className="earth-glow" />
                    <div className="earth-land land-one" />
                    <div className="earth-land land-two" />
                    <div className="earth-land land-three" />
                  </div>

                  <div className="orbit-path path-one" />
                  <div className="orbit-path path-two" />

                  <span className="object-dot dot-one" />
                  <span className="object-dot dot-two danger" />
                  <span className="object-dot dot-three" />
                  <span className="object-dot dot-four danger" />
                  <span className="object-dot dot-five" />

                  <div className="orbit-label label-one">SAT-204</div>
                  <div className="orbit-label label-two">DEB-8821</div>

                  <div className="map-center-label">
                    <Crosshair size={13} />
                    EARTH / LEO
                  </div>

                  <div className="map-legend">
                    <span><i className="legend-sat" /> Satellite</span>
                    <span><i className="legend-debris" /> Debris</span>
                    <span><i className="legend-risk" /> High risk</span>
                  </div>

                </div>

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
                    <div className="panel-kicker">THREAT ASSESSMENT</div>
                    <h2>
                      Conjunction alerts <span className="count">03</span>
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
                        filter === 'All objects' ? 'Debris' : 'All objects'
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
                    <div className="panel-kicker">DECISION SUPPORT</div>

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

            {/* NEW MONITORING ACTIVITY SECTION */}

            <section className="mission-activity">

              <div className="activity-heading">

                <div>
                  <div className="panel-kicker">MISSION OPERATIONS</div>
                  <h2>Monitoring activity</h2>
                </div>

                <span className="activity-tag">DEMO TELEMETRY</span>

              </div>

              <div className="activity-grid">

                <div className="activity-card">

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

                <div className="activity-card">

                  <div className="activity-icon orange">
                    <AlertTriangle size={19} />
                  </div>

                  <div className="activity-copy">
                    <span>COLLISION ASSESSMENT</span>
                    <strong>3 events detected</strong>
                    <small>Review conjunction alerts</small>
                  </div>

                  <span className="activity-status warning">REVIEW</span>

                </div>

                <div className="activity-card">

                  <div className="activity-icon green">
                    <Wifi size={19} />
                  </div>

                  <div className="activity-copy">
                    <span>SENSOR NETWORK</span>
                    <strong>4 nodes online</strong>
                    <small>Simulated sensor telemetry</small>
                  </div>

                  <span className="activity-status">ONLINE</span>

                </div>

              </div>

            </section>

            {/* BOTTOM STATUS */}

            <div className="bottom-status">

              <div>
                <span className="pulse" />
                ALL SYSTEMS OPERATIONAL
              </div>

              <span>Last simulated update: just now</span>
              <span>Data source: DEMO ORBITAL CATALOGUE</span>

            </div>

          </>}

          {/* ORBITAL MAP */}

          {page === 'Orbital Map' && (
            <section className="panel detail-page">

              <div className="panel-head">

                <div>
                  <div className="panel-kicker">OBJECT CATALOGUE</div>
                  <h2>Orbital object explorer</h2>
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

              <p className="muted">
                This first milestone uses a stylized 2D orbital schematic.
                Set 2 replaces it with an interactive 3D scene.
              </p>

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
                      <span>Altitude <b>{o.altitude} km</b></span>
                      <span>Inclination <b>{o.inclination}°</b></span>
                      <span>Velocity <b>{o.speed} km/s</b></span>
                    </div>

                  </div>
                ))}

              </div>

            </section>
          )}

          {/* CONJUNCTION ALERTS */}

          {page === 'Conjunction Alerts' && (
            <section className="panel detail-page">

              <div className="panel-head">

                <div>
                  <div className="panel-kicker">THREAT ASSESSMENT</div>
                  <h2>Conjunction event queue</h2>
                </div>

                <span className="beta-tag">SIMULATED DATA</span>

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
                    Decision-support mode · Demo responses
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
                        {m.role === 'assistant' ? 'ORBITGUARD AI' : 'YOU'}
                      </small>
                      <p>{m.text}</p>
                    </div>

                  </div>
                ))}

              </div>

              <div className="chat-compose">

                <input
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder="Ask about a conjunction or response procedure..."
                />

                <button className="btn-primary" onClick={send}>
                  <MessageSquare size={15} />
                  Send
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

              <div className="sensor-grid">

                {[
                  'LEO optical array',
                  'Radar station Alpha',
                  'Onboard proximity sensor',
                  'Ground relay network'
                ].map((s, i) => (
                  <div className="sensor-card" key={s}>

                    <div className="sensor-card-head">
                      <Radio size={19} />
                      <span className="sensor-online">● ONLINE</span>
                    </div>

                    <b>{s}</b>

                    <small>
                      NODE-0{i + 1} · {i === 2 ? 'SPACECRAFT' : 'GROUND'}
                    </small>

                    <div className="sensor-bar">
                      <i style={{ width: `${[96, 88, 99, 92][i]}%` }} />
                    </div>

                    <div className="sensor-foot">
                      <span>Signal quality</span>
                      <b>{[96, 88, 99, 92][i]}%</b>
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
