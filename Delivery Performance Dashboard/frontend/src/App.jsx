
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, AreaChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  Treemap, BarChart, Bar, ScatterChart, Scatter, ZAxis, Legend, ComposedChart
} from 'recharts';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const ORANGE = '#ff7900';
const GREEN = '#08c978';
const GOLD = '#ffc247';
const RED = '#ff414b';
const BLUE = '#1688ff';

const PALETTE = [
  ORANGE, BLUE, '#7134c7', '#12ad45',
  '#e84b9b', '#08a6a6', '#e2a52c'
];

const fmt = n => Number(n || 0).toLocaleString('en-IN');
const pct = n => `${Number(n || 0).toFixed(1)}%`;

const nice = s =>
  String(s || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

const tip = {
  background: '#111',
  border: '1px solid #53351d',
  borderRadius: 8,
  color: '#fff',
  fontSize: 12
};

function Filter({ title, value, options, all, onChange }) {
  return (
    <label className="slicer">
      <span>{title}</span>

      <select
        value={value}
        onChange={e => onChange(e.target.value)}
      >
        <option value="All">{all}</option>

        {options.map(x => (
          <option key={x} value={x}>
            {nice(x)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Panel({ title, subtitle, className = '', children, legend }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>

        {legend || <span className="dots">•••</span>}
      </div>

      {children}
    </section>
  );
}

/* Package treemap labels without tile outlines */
function TreeCell({ x, y, width, height, name, fill, value }) {
  if (width < 35 || height < 28) return null;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="7"
        fill={fill}
        stroke="none"
      />

      <text
        x={x + 10}
        y={y + 22}
        fill="#ffffff"
        fontSize="12"
        fontWeight="700"
      >
        {String(name).slice(0, 18)}
      </text>

      <text
        x={x + 10}
        y={y + 40}
        fill="#ffffff"
        fontSize="11"
        fontWeight="500"
      >
        {fmt(value)}
      </text>
    </g>
  );
}

export default function App() {
  const [options, setOptions] = useState({
    regions: [],
    vehicles: [],
    weather: []
  });

  const [f, setF] = useState({
    region: 'All',
    status: 'All',
    vehicle: 'All',
    weather: 'All'
  });

  const [d, setD] = useState({
    total: 0,
    status: [],
    distance: [],
    vehicles: [],
    packages: [],
    weatherStatus: [],
    partners: [],
    scatter: [],
    insights: {}
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const set = (k, v) => setF(old => ({ ...old, [k]: v }));

  const query = new URLSearchParams(f).toString();

  useEffect(() => {
    fetch(`${API}/api/filter-options`)
      .then(r => r.json())
      .then(setOptions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let dead = false;

    (async () => {
      setLoading(true);
      setError('');

      try {
        const names = [
          'total-deliveries',
          'delivery-status',
          'distance-analysis',
          'vehicle-type-breakdown',
          'package-type-breakdown',
          'weather-status-breakdown',
          'partner-performance',
          'regional-scatter',
          'quick-insights'
        ];

        const rs = await Promise.all(
          names.map(n => fetch(`${API}/api/${n}?${query}`))
        );

        if (rs.some(r => !r.ok)) {
          throw Error('Unable to load dashboard data. Check the API.');
        }

        const a = await Promise.all(rs.map(r => r.json()));

        if (dead) return;

        setD({
          total: a[0].total_deliveries || 0,
          status: a[1],
          distance: a[2],
          vehicles: a[3],
          packages: a[4],
          weatherStatus: a[5],
          partners: a[6],
          scatter: a[7],
          insights: a[8]
        });

      } catch (e) {
        if (!dead) setError(e.message);
      } finally {
        if (!dead) setLoading(false);
      }
    })();

    return () => {
      dead = true;
    };
  }, [query]);

  const count = s =>
    d.status.find(x => String(x.name).toLowerCase() === s)?.value || 0;

  const delivered = count('delivered');
  const delayed = count('delayed');
  const failed = count('failed');

  const success = d.total ? delivered / d.total * 100 : 0;
  const delay = d.total ? delayed / d.total * 100 : 0;

  const statusColors = {
    delivered: ORANGE,
    delayed: GOLD,
    failed: RED
  };

  const packageData = d.packages.map((x, i) => ({
    name: nice(x.name),
    size: x.value,
    value: x.value,
    fill: PALETTE[i % PALETTE.length]
  }));

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <h1>Delivery<span>Flow</span></h1>
          <small>ANALYTICS PLATFORM</small>
        </div>

        <p className="nav-caption">MAIN MENU</p>

        <nav>
          <a className="nav active" href="#top">
            <i>▦</i>Dashboard
          </a>

          <a className="nav" href="#analytics">
            <i>▥</i>Analytics
          </a>

          <a className="nav" href="#insights">
            <i>♧</i>Insights
          </a>
        </nav>

        <div className="ontime">
          <div className="truck">➟ 🚚</div>
          <strong>On-Time Delivery</strong>
          <b>{pct(success)}</b>
          <small><em>↑ 2.4%</em> vs last month</small>
        </div>

      </aside>

      <main className="main" id="top">

        <section className="filters">

          <div className="filter-title">
            <b>▼</b>
            <strong>Filters</strong>
          </div>

          <Filter
            title="Region"
            value={f.region}
            options={options.regions}
            all="All Regions"
            onChange={v => set('region', v)}
          />

          <Filter
            title="Delivery Status"
            value={f.status}
            options={['delivered', 'delayed', 'failed']}
            all="All Statuses"
            onChange={v => set('status', v)}
          />

          <Filter
            title="Vehicle Type"
            value={f.vehicle}
            options={options.vehicles}
            all="All Types"
            onChange={v => set('vehicle', v)}
          />

          <Filter
            title="Weather Condition"
            value={f.weather}
            options={options.weather}
            all="All Weather"
            onChange={v => set('weather', v)}
          />

          <button
            className="reset"
            onClick={() => setF({
              region: 'All',
              status: 'All',
              vehicle: 'All',
              weather: 'All'
            })}
          >
            ⟳ <span>Reset</span>
          </button>

        </section>

        {loading && (
          <div className="loading-screen">
            <div className="loading-cartoon">🚚</div>
            <h3>Preparing Your Dashboard</h3>
            <p>Getting your delivery insights ready...</p>

            <div className="loading-track">
              <div className="loading-progress"></div>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="error">{error}</div>
        )}

        {!loading && !error && <>

          <section className="kpis">

            <div className="kpi orange">
              <i>⬡</i>
              <div>
                <span>Total Deliveries</span>
                <b>{fmt(d.total)}</b>
                <small>
                  ● &nbsp;
                  {f.region === 'All' ? 'All Regions' : nice(f.region)}
                </small>
              </div>
            </div>

            <div className="kpi green">
              <i>✓</i>
              <div>
                <span>Delivered</span>
                <b>{fmt(delivered)}</b>
                <small>
                  <em>↑ {pct(success)}</em> &nbsp;Success Rate
                </small>
              </div>
            </div>

            <div className="kpi gold">
              <i>◷</i>
              <div>
                <span>Delayed</span>
                <b>{fmt(delayed)}</b>
                <small>
                  <em>{pct(delay)}</em> &nbsp;Delay Rate
                </small>
              </div>
            </div>

            <div className="kpi red">
              <i>!</i>
              <div>
                <span>Failed</span>
                <b>{fmt(failed)}</b>
                <small>● &nbsp;Failed Deliveries</small>
              </div>
            </div>

          </section>

          <section className="charts" id="analytics">

            {/* DELIVERY DISTANCE TREND */}
            <Panel
              title="Delivery Distance Trend"
              subtitle="Delivery volume by distance range"
              className="distance"
            >
              <span className="trend">↑ 12.5%</span>

              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={d.distance}
                  margin={{ top: 22, right: 16, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient
                      id="fillOrange"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={ORANGE}
                        stopOpacity={0.55}
                      />

                      <stop
                        offset="95%"
                        stopColor={ORANGE}
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#343434"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="distance_range"
                    tick={{ fill: '#ddd', fontSize: 11 }}
                    axisLine={{ stroke: '#555' }}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: '#aaa', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tip}
                    formatter={v => [fmt(v), 'Deliveries']}
                  />

                  {/* Shaded area underneath the line */}
                  <Area
                    type="monotone"
                    dataKey="total_deliveries"
                    name="Deliveries"
                    stroke={ORANGE}
                    strokeWidth={2}
                    fill="url(#fillOrange)"
                    fillOpacity={1}
                    activeDot={false}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />

                  {/* Orange trend line on top of the shaded area */}
                  <Line
                    type="monotone"
                    dataKey="total_deliveries"
                    name="Delivery Trend"
                    stroke={ORANGE}
                    strokeWidth={3}
                    dot={false}
                    activeDot={{
                      r: 6,
                      fill: ORANGE,
                      stroke: '#fff',
                      strokeWidth: 2
                    }}
                    connectNulls
                    isAnimationActive={false}
                  />

                </AreaChart>
              </ResponsiveContainer>
            </Panel>

            {/* DELIVERY STATUS */}
            <Panel
              title="Delivery Status"
              subtitle="Distribution of delivery outcomes"
              className="status"
            >
              <div className="status-layout">

                <div className="donut">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={d.status}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="61%"
                        outerRadius="88%"
                        paddingAngle={2}
                        stroke="none"
                      >
                        {d.status.map(x => (
                          <Cell
                            key={x.name}
                            fill={
                              statusColors[String(x.name).toLowerCase()] || ORANGE
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={tip}
                        formatter={fmt}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="donut-center">
                    <b>{fmt(d.total)}</b>
                    <small>Total</small>
                  </div>
                </div>

                <div className="status-legend">
                  {d.status.map(x => (
                    <div key={x.name}>
                      <i
                        style={{
                          background:
                            statusColors[String(x.name).toLowerCase()] || ORANGE
                        }}
                      />

                      <span>
                        <b>{nice(x.name)}</b>
                        <small>
                          {fmt(x.value)} (
                          {pct(d.total ? x.value / d.total * 100 : 0)})
                        </small>
                      </span>
                    </div>
                  ))}
                </div>

              </div>
            </Panel>

            {/* VEHICLE TYPE */}
            <Panel
              title="Vehicle Type"
              subtitle="Delivery volume by vehicle"
              className="vehicle"
            >
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={d.vehicles} outerRadius="67%">
                  <PolarGrid stroke="#444" />

                  <PolarAngleAxis
                    dataKey="name"
                    tick={{ fill: '#eee', fontSize: 11 }}
                  />

                  <Radar
                    dataKey="value"
                    stroke={ORANGE}
                    fill={ORANGE}
                    fillOpacity=".38"
                    label={{
                      fill: '#fff',
                      fontSize: 10,
                      position: 'outside',
                      formatter: fmt
                    }}
                  />

                  <Tooltip
                    contentStyle={tip}
                    formatter={fmt}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Panel>

            {/* PACKAGE TYPE */}
            <Panel
              title="Package Type Analysis"
              subtitle="Delivery volume by package category"
              className="packages"
            >
              <ResponsiveContainer width="100%" height="100%">
                <Treemap
                  data={packageData}
                  dataKey="size"
                  aspectRatio={1.6}
                  stroke="none"
                  content={<TreeCell />}
                >
                  <Tooltip
                    contentStyle={tip}
                    formatter={fmt}
                  />
                </Treemap>
              </ResponsiveContainer>
            </Panel>

            {/* WEATHER CONDITIONS */}
            <Panel
              title="Weather Conditions"
              subtitle="Delivery performance by weather"
              className="weather"
              legend={
                <div className="legend-small">
                  <span>🟠 Delivered</span>
                  <span>🟡 Delayed</span>
                  <span>🔴 Failed</span>
                </div>
              }
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={d.weatherStatus}
                  margin={{ top: 20, right: 8, left: -18, bottom: 0 }}
                  barGap={3}
                >
                  <CartesianGrid
                    stroke="#333"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="weather_condition"
                    tick={{ fill: '#ddd', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: '#aaa', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tip}
                    formatter={fmt}
                  />

                  <Bar
                    dataKey="delivered"
                    name="Delivered"
                    fill={ORANGE}
                    radius={[3, 3, 0, 0]}
                    label={{
                      position: 'top',
                      fill: '#ffbf78',
                      fontSize: 9,
                      formatter: v =>
                        v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v
                    }}
                  />

                  <Bar
                    dataKey="delayed"
                    name="Delayed"
                    fill={GOLD}
                    radius={[3, 3, 0, 0]}
                    label={{
                      position: 'top',
                      fill: '#ffe08b',
                      fontSize: 9,
                      formatter: v =>
                        v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v
                    }}
                  />

                  <Bar
                    dataKey="failed"
                    name="Failed"
                    fill={RED}
                    radius={[3, 3, 0, 0]}
                    label={{
                      position: 'top',
                      fill: '#ff8c91',
                      fontSize: 9,
                      formatter: v =>
                        v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v
                    }}
                  />

                </BarChart>
              </ResponsiveContainer>
            </Panel>

            {/* DELIVERY PARTNERS */}
            <Panel
              title="Delivery Partners"
              subtitle="Performance by logistics partner"
              className="partners"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={d.partners}
                  layout="vertical"
                  margin={{ top: 3, right: 27, left: 5, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="#333"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={v => v + '%'}
                    tick={{ fill: '#aaa', fontSize: 10 }}
                    axisLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tick={{ fill: '#ddd', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tip}
                    formatter={v => [pct(v), 'Success rate']}
                  />

                  <Bar
                    dataKey="on_time_rate"
                    radius={[0, 7, 7, 0]}
                    barSize={14}
                    label={{
                      position: 'right',
                      fill: '#fff',
                      fontSize: 10,
                      formatter: v => Math.round(v) + '%'
                    }}
                  >
                    {d.partners.map((x, i) => (
                      <Cell
                        key={x.name}
                        fill={[
                          ORANGE, GREEN, BLUE, '#963cff', '#ff5c8a'
                        ][i % 5]}
                      />
                    ))}
                  </Bar>

                </BarChart>
              </ResponsiveContainer>
            </Panel>

            {/* REGIONAL PERFORMANCE */}
            <Panel
              title="Regional Performance"
              subtitle="Delivery distribution across regions"
              className="regional"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart
                  margin={{ top: 12, right: 10, left: 0, bottom: 3 }}
                >
                  <CartesianGrid stroke="#333" />

                  <XAxis
                    type="number"
                    dataKey="region_index"
                    domain={[
                      0,
                      Math.max(4, ...d.scatter.map(x => x.region_index))
                    ]}
                    tickFormatter={v =>
                      d.scatter.find(x => x.region_index === v)?.region || ''
                    }
                    tick={{ fill: '#ddd', fontSize: 10 }}
                  />

                  <YAxis
                    type="number"
                    dataKey="total_deliveries"
                    tick={{ fill: '#aaa', fontSize: 10 }}
                    axisLine={false}
                  />

                  <ZAxis
                    dataKey="total_deliveries"
                    range={[45, 100]}
                  />

                  <Tooltip
                    contentStyle={tip}
                    formatter={fmt}
                  />

                  <Scatter
                    name="Delivered"
                    data={d.scatter.filter(x => x.status === 'delivered')}
                    fill={ORANGE}
                  />

                  <Scatter
                    name="Delayed"
                    data={d.scatter.filter(x => x.status === 'delayed')}
                    fill={BLUE}
                  />

                  <Scatter
                    name="Failed"
                    data={d.scatter.filter(x => x.status === 'failed')}
                    fill={GREEN}
                  />

                  <Legend
                    wrapperStyle={{ fontSize: 10, color: '#ddd' }}
                  />

                </ScatterChart>
              </ResponsiveContainer>
            </Panel>

          
{/* QUICK INSIGHTS */}
<Panel
  title="Quick Insights"
  subtitle="Signals from your delivery data"
  className="route quick-insights"
>

  <div className="quick-insights-content">

    {/* INSIGHT DETAILS - LEFT SIDE */}
    <div className="quick-insight-list">

      <div className="quick-insight-row">
        <span>
          <b>Delivery Success Rate</b>
          <strong>{pct(success)}</strong>
        </span>
      </div>

      <div className="quick-insight-row">
        <span>
          <b>Weather-Related Delays</b>
          <strong>
            {pct(d.insights.weather_delay_rate || 0)}
          </strong>
        </span>
      </div>

      <div className="quick-insight-row">
        <span>
          <b>Top Delivery Partner</b>
          <strong className="orange-text">
            {d.insights.top_partner || '—'}
          </strong>
        </span>
      </div>

    </div>

    {/* GROWTH BAR CHART - RIGHT SIDE */}
    <div className="quick-insight-visual">
      <svg
        viewBox="0 0 160 110"
        role="img"
        aria-label="Growing bar chart"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id="growthBars"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#ff9a36" />
            <stop offset="100%" stopColor="#a84900" />
          </linearGradient>
        </defs>

        <path
          d="M8 96 H153"
          stroke="#49301d"
          strokeWidth="1"
        />

        <rect x="17" y="72" width="17" height="24" rx="3" fill="url(#growthBars)" />
        <rect x="44" y="59" width="17" height="37" rx="3" fill="url(#growthBars)" />
        <rect x="71" y="43" width="17" height="53" rx="3" fill="url(#growthBars)" />
        <rect x="98" y="26" width="17" height="70" rx="3" fill="url(#growthBars)" />
        <rect x="125" y="9" width="17" height="87" rx="3" fill="url(#growthBars)" />

        <path
          d="M25 65 L52 52 L79 36 L106 19 L133 5"
          fill="none"
          stroke="#ffc247"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M125 5 H133 V13"
          fill="none"
          stroke="#ffc247"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>

  </div>

</Panel>

          </section>

          <footer className="footer" id="reports">
            <span>DeliveryFlow Analytics</span>
            <span>React · FastAPI · PostgreSQL</span>
          </footer>

        </>}

      </main>
    </div>
  );
}
