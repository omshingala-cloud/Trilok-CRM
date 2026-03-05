import { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, TrendingUp, FileText, CreditCard,
  CheckSquare, BarChart2, Plus, Search, X, Clock, Phone,
  Mail, MapPin, Building, ChevronDown, ChevronRight,
  Flame, Droplets, Thermometer, DollarSign, Package,
  Truck, AlertCircle, Edit3, Trash2, Bell, Filter,
  ArrowUpRight, ArrowDownRight, Calendar, User, Target,
  ClipboardList, CheckCircle, XCircle, MoreHorizontal
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// ─── Fonts ───────────────────────────────────────────────────────────────────
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

// ─── Theme ───────────────────────────────────────────────────────────────────
const T = {
  bg: "#0a0c10",
  surface: "#111318",
  card: "#161b22",
  border: "#21262d",
  borderLight: "#30363d",
  text: "#e6edf3",
  muted: "#7d8590",
  accent: "#f0a500",
  accentDim: "#f0a50020",
  hot: "#ef4444",
  hotDim: "#ef444420",
  warm: "#f97316",
  warmDim: "#f9731620",
  cold: "#3b82f6",
  coldDim: "#3b82f620",
  green: "#22c55e",
  greenDim: "#22c55e20",
  purple: "#a855f7",
  purpleDim: "#a855f720",
};

const stageColors = {
  "Inquiry / Lead": "#3b82f6",
  "Quotation Sent": "#f0a500",
  "Negotiation": "#f97316",
  "Order Confirmed": "#22c55e",
  "Production": "#a855f7",
  "Delivery": "#06b6d4",
  "Payment Collected": "#10b981",
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const initialLeads = [
  { id: 1, company: "Rajesh Infra Pvt Ltd", contact: "Rajesh Mehta", phone: "+91 98765 43210", email: "rajesh@rajeshinfra.com", type: "hot", stage: "Negotiation", value: 4200000, product: "Hollow Core Slabs", location: "Ahmedabad", lastContact: "2026-02-28", nextFollowUp: "2026-03-02", notes: "Urgent project deadline. Ready to close.", customerType: "Real Estate Developer" },
  { id: 2, company: "Gujarat Municipal Corp", contact: "IAS Priya Sharma", phone: "+91 79000 11234", email: "priya.s@gmc.gov.in", type: "warm", stage: "Quotation Sent", value: 12500000, product: "Precast Bridges & Culverts", location: "Gandhinagar", lastContact: "2026-02-25", nextFollowUp: "2026-03-05", notes: "Government tender. Follow up on decision.", customerType: "Government / Municipality" },
  { id: 3, company: "Tata Projects Ltd", contact: "Amit Kulkarni", phone: "+91 22123 45678", email: "amit.k@tataprojects.com", type: "hot", stage: "Order Confirmed", value: 8700000, product: "Precast Columns & Beams", location: "Mumbai", lastContact: "2026-02-27", nextFollowUp: "2026-03-03", notes: "PO received. Production starts next week.", customerType: "Contractors & Builders" },
  { id: 4, company: "Adani Realty", contact: "Sanjay Joshi", phone: "+91 79456 78901", email: "s.joshi@adanirealty.com", type: "warm", stage: "Inquiry / Lead", value: 6300000, product: "Precast Walls & Panels", location: "Surat", lastContact: "2026-02-20", nextFollowUp: "2026-03-06", notes: "Initial discussion done. Sending detailed brochure.", customerType: "Real Estate Developer" },
  { id: 5, company: "L&T Construction", contact: "Kavita Patel", phone: "+91 22987 65432", email: "kavita.p@lntecc.com", type: "hot", stage: "Production", value: 15200000, product: "Precast Stadium Structures", location: "Pune", lastContact: "2026-02-26", nextFollowUp: "2026-03-04", notes: "Production 60% complete. On schedule.", customerType: "Contractors & Builders" },
  { id: 6, company: "Shapoorji Pallonji", contact: "Rohan Shah", phone: "+91 22345 67890", email: "r.shah@shapoorji.com", type: "cold", stage: "Inquiry / Lead", value: 2100000, product: "Precast Staircases", location: "Navi Mumbai", lastContact: "2026-02-10", nextFollowUp: "2026-03-10", notes: "Not responding. Try again next week.", customerType: "Contractors & Builders" },
  { id: 7, company: "NHAI", contact: "Dir. R.K. Verma", phone: "+91 11234 56789", email: "rk.verma@nhai.gov.in", type: "warm", stage: "Negotiation", value: 34000000, product: "Precast Road Barriers & Segments", location: "Delhi", lastContact: "2026-02-22", nextFollowUp: "2026-03-07", notes: "Price negotiation ongoing.", customerType: "Government / Municipality" },
  { id: 8, company: "Phoenix Mills", contact: "Deepa Nair", phone: "+91 22456 78012", email: "deepa@phoenixmills.in", type: "cold", stage: "Quotation Sent", value: 3800000, product: "Precast Parking Slabs", location: "Chennai", lastContact: "2026-02-05", nextFollowUp: "2026-03-15", notes: "Comparing quotes with competitors.", customerType: "Real Estate Developer" },
  { id: 9, company: "Reliance Industries", contact: "Vivek Mishra", phone: "+91 22567 89123", email: "vivek.m@ril.com", type: "hot", stage: "Delivery", value: 7600000, product: "Industrial Precast Units", location: "Jamnagar", lastContact: "2026-02-28", nextFollowUp: "2026-03-01", notes: "Delivery in progress. Final batch dispatch tomorrow.", customerType: "Large Manufacturing Industry" },
  { id: 10, company: "Godrej Properties", contact: "Anita Rao", phone: "+91 22678 90234", email: "anita.r@godrejproperties.com", type: "warm", stage: "Payment Collected", value: 5500000, product: "Precast Boundary Walls", location: "Hyderabad", lastContact: "2026-02-15", nextFollowUp: null, notes: "Project complete. Payment received in full.", customerType: "Real Estate Developer" },
];

const initialTasks = [
  { id: 1, title: "Follow up with Gujarat Municipal Corp on quotation", dueDate: "2026-03-05", priority: "high", done: false, leadId: 2, company: "Gujarat Municipal Corp" },
  { id: 2, title: "Send production update to L&T Construction", dueDate: "2026-03-04", priority: "high", done: false, leadId: 5, company: "L&T Construction" },
  { id: 3, title: "Prepare revised quote for NHAI negotiation", dueDate: "2026-03-03", priority: "high", done: false, leadId: 7, company: "NHAI" },
  { id: 4, title: "Call Shapoorji Pallonji - re-engage cold lead", dueDate: "2026-03-10", priority: "medium", done: false, leadId: 6, company: "Shapoorji Pallonji" },
  { id: 5, title: "Confirm delivery schedule with Reliance Industries", dueDate: "2026-03-01", priority: "high", done: false, leadId: 9, company: "Reliance Industries" },
  { id: 6, title: "Send project completion report to Godrej Properties", dueDate: "2026-03-08", priority: "low", done: true, leadId: 10, company: "Godrej Properties" },
  { id: 7, title: "Schedule site visit for Adani Realty", dueDate: "2026-03-06", priority: "medium", done: false, leadId: 4, company: "Adani Realty" },
];

const initialQuotations = [
  { id: "Q-2026-001", leadId: 2, company: "Gujarat Municipal Corp", product: "Precast Bridges & Culverts", qty: 250, rate: 50000, total: 12500000, status: "Pending", date: "2026-02-20", validTill: "2026-03-20" },
  { id: "Q-2026-002", leadId: 7, company: "NHAI", product: "Road Barriers & Segments", qty: 1200, rate: 28333, total: 34000000, status: "Under Review", date: "2026-02-18", validTill: "2026-03-18" },
  { id: "Q-2026-003", leadId: 8, company: "Phoenix Mills", product: "Parking Slabs", qty: 190, rate: 20000, total: 3800000, status: "Pending", date: "2026-02-08", validTill: "2026-03-08" },
  { id: "Q-2026-004", leadId: 3, company: "Tata Projects Ltd", product: "Columns & Beams", qty: 300, rate: 29000, total: 8700000, status: "Accepted", date: "2026-02-15", validTill: "2026-03-15" },
  { id: "Q-2026-005", leadId: 1, company: "Rajesh Infra Pvt Ltd", product: "Hollow Core Slabs", qty: 420, rate: 10000, total: 4200000, status: "Negotiating", date: "2026-02-22", validTill: "2026-03-22" },
  { id: "Q-2026-006", leadId: 10, company: "Godrej Properties", product: "Boundary Walls", qty: 550, rate: 10000, total: 5500000, status: "Accepted", date: "2026-01-20", validTill: "2026-02-20" },
];

const initialPayments = [
  { id: "INV-2026-001", company: "Tata Projects Ltd", amount: 4350000, type: "Advance (50%)", status: "Received", date: "2026-02-16", dueDate: "2026-02-16", stage: "Order Confirmed" },
  { id: "INV-2026-002", company: "L&T Construction", amount: 7600000, type: "Advance (50%)", status: "Received", date: "2026-02-10", dueDate: "2026-02-10", stage: "Production" },
  { id: "INV-2026-003", company: "Reliance Industries", amount: 7600000, type: "Full Payment", status: "Received", date: "2026-02-20", dueDate: "2026-02-20", stage: "Delivery" },
  { id: "INV-2026-004", company: "Godrej Properties", amount: 5500000, type: "Full Payment", status: "Received", date: "2026-02-15", dueDate: "2026-02-15", stage: "Complete" },
  { id: "INV-2026-005", company: "Tata Projects Ltd", amount: 4350000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-03-15", stage: "Delivery" },
  { id: "INV-2026-006", company: "L&T Construction", amount: 7600000, type: "Balance (50%)", status: "Pending", date: null, dueDate: "2026-04-01", stage: "After Delivery" },
  { id: "INV-2026-007", company: "NHAI", amount: 17000000, type: "Advance (50%)", status: "Awaiting PO", date: null, dueDate: "2026-03-25", stage: "On Order" },
];

const revenueData = [
  { month: "Sep", received: 3200000, pending: 1500000 },
  { month: "Oct", received: 5800000, pending: 2200000 },
  { month: "Nov", received: 4100000, pending: 3000000 },
  { month: "Dec", received: 7200000, pending: 1800000 },
  { month: "Jan", received: 9500000, pending: 4200000 },
  { month: "Feb", received: 25050000, pending: 36700000 },
];

const pipelineData = [
  { stage: "Inquiry", count: 2, value: 8400000 },
  { stage: "Quote Sent", count: 2, value: 16300000 },
  { stage: "Negotiation", count: 2, value: 38200000 },
  { stage: "Confirmed", count: 1, value: 8700000 },
  { stage: "Production", count: 1, value: 15200000 },
  { stage: "Delivery", count: 1, value: 7600000 },
  { stage: "Collected", count: 1, value: 5500000 },
];

const customerTypeData = [
  { name: "Real Estate", value: 4, color: "#f0a500" },
  { name: "Government", value: 2, color: "#3b82f6" },
  { name: "Contractors", value: 3, color: "#22c55e" },
  { name: "Industries", value: 1, color: "#a855f7" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n) => n >= 10000000 ? `₹${(n / 10000000).toFixed(2)}Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${n.toLocaleString()}`;
const leadTypeConfig = { hot: { color: T.hot, bg: T.hotDim, icon: Flame, label: "Hot" }, warm: { color: T.warm, bg: T.warmDim, icon: Thermometer, label: "Warm" }, cold: { color: T.cold, bg: T.coldDim, icon: Droplets, label: "Cold" } };

const Badge = ({ type }) => {
  const cfg = leadTypeConfig[type];
  const Icon = cfg.icon;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 600, letterSpacing: "0.5px" }}>
      <Icon size={10} /> {cfg.label}
    </span>
  );
};

const StageBadge = ({ stage }) => (
  <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 4, background: `${stageColors[stage]}18`, color: stageColors[stage], fontSize: 11, fontWeight: 600, border: `1px solid ${stageColors[stage]}30` }}>
    {stage}
  </span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, ...style }}>{children}</div>
);

const StatCard = ({ label, value, sub, icon: Icon, color, delta }) => (
  <Card style={{ padding: "20px 24px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <p style={{ color: T.muted, fontSize: 12, fontWeight: 500, textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>{label}</p>
        <p style={{ color: T.text, fontSize: 26, fontWeight: 700, margin: "6px 0 4px", fontFamily: "'JetBrains Mono', monospace" }}>{value}</p>
        {sub && <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{sub}</p>}
      </div>
      <div style={{ background: `${color}20`, borderRadius: 10, padding: 10 }}>
        <Icon size={20} color={color} />
      </div>
    </div>
    {delta !== undefined && (
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 12 }}>
        {delta >= 0 ? <ArrowUpRight size={14} color={T.green} /> : <ArrowDownRight size={14} color={T.hot} />}
        <span style={{ color: delta >= 0 ? T.green : T.hot, fontSize: 12, fontWeight: 600 }}>{Math.abs(delta)}% vs last month</span>
      </div>
    )}
  </Card>
);

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
const Dashboard = ({ leads, tasks, payments, quotations }) => {
  const totalPipeline = leads.reduce((s, l) => s + l.value, 0);
  const totalReceived = payments.filter(p => p.status === "Received").reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === "Pending").reduce((s, p) => s + p.amount, 0);
  const hotLeads = leads.filter(l => l.type === "hot").length;
  const overdueTasks = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;

  const recentLeads = [...leads].sort((a, b) => new Date(b.lastContact) - new Date(a.lastContact)).slice(0, 5);

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ color: T.text, fontSize: 22, fontWeight: 700, margin: 0 }}>Good morning 👋</h2>
        <p style={{ color: T.muted, fontSize: 14, margin: "4px 0 0" }}>Here's what's happening with your pipeline today.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <StatCard label="Total Pipeline" value={fmt(totalPipeline)} sub={`${leads.length} active deals`} icon={TrendingUp} color={T.accent} delta={18} />
        <StatCard label="Revenue Received" value={fmt(totalReceived)} sub="This financial year" icon={DollarSign} color={T.green} delta={32} />
        <StatCard label="Pending Payments" value={fmt(totalPending)} sub="To be collected" icon={CreditCard} color={T.warm} />
        <StatCard label="Hot Leads" value={hotLeads} sub={`${overdueTasks} overdue tasks`} icon={Flame} color={T.hot} />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Revenue Overview (₹)</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="recv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.green} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={T.green} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.accent} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={T.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11 }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000000).toFixed(0)}M`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={(v) => [fmt(v)]} />
              <Area type="monotone" dataKey="received" stroke={T.green} fill="url(#recv)" name="Received" strokeWidth={2} />
              <Area type="monotone" dataKey="pending" stroke={T.accent} fill="url(#pend)" name="Pending" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Customer Types</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={customerTypeData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {customerTypeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {customerTypeData.map(d => (
              <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.color }} />
                  <span style={{ color: T.muted, fontSize: 12 }}>{d.name}</span>
                </div>
                <span style={{ color: T.text, fontSize: 12, fontWeight: 600 }}>{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Pipeline Bar + Recent Leads */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Pipeline by Stage</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pipelineData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
              <XAxis type="number" stroke={T.muted} tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000000).toFixed(0)}M`} />
              <YAxis type="category" dataKey="stage" stroke={T.muted} tick={{ fontSize: 11 }} width={70} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={(v) => [fmt(v), "Value"]} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} fill={T.accent} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 12px", fontSize: 14 }}>Recent Activity</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentLeads.map(l => (
              <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: T.surface, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ color: T.text, fontWeight: 600, fontSize: 13 }}>{l.company}</span>
                  <span style={{ color: T.muted, fontSize: 11 }}>{l.stage} · {l.lastContact}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span style={{ color: T.accent, fontWeight: 700, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(l.value)}</span>
                  <Badge type={l.type} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── LEADS ────────────────────────────────────────────────────────────────────
const Leads = ({ leads, setLeads }) => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStage, setFilterStage] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});

  const filtered = leads.filter(l => {
    const matchSearch = l.company.toLowerCase().includes(search.toLowerCase()) || l.contact.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || l.type === filterType;
    const matchStage = filterStage === "all" || l.stage === filterStage;
    return matchSearch && matchType && matchStage;
  });

  const stages = ["Inquiry / Lead", "Quotation Sent", "Negotiation", "Order Confirmed", "Production", "Delivery", "Payment Collected"];

  const openEdit = (lead) => { setSelected(lead); setForm({ ...lead }); setShowModal(true); };
  const openNew = () => { setSelected(null); setForm({ type: "warm", stage: "Inquiry / Lead", value: 0, customerType: "Contractors & Builders" }); setShowModal(true); };

  const saveForm = () => {
    if (selected) {
      setLeads(leads.map(l => l.id === selected.id ? { ...l, ...form } : l));
    } else {
      setLeads([...leads, { ...form, id: Date.now(), lastContact: new Date().toISOString().slice(0, 10) }]);
    }
    setShowModal(false);
  };

  const deleteLead = (id) => setLeads(leads.filter(l => l.id !== id));

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Leads & Deals</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{leads.length} total · {leads.filter(l => l.type === "hot").length} hot</p>
        </div>
        <button onClick={openNew} style={{ display: "flex", alignItems: "center", gap: 8, background: T.accent, color: "#000", border: "none", borderRadius: 8, padding: "9px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
          <Plus size={16} /> Add Lead
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Search size={14} color={T.muted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company or contact..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, width: "100%" }} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer" }}>
          <option value="all">All Types</option>
          <option value="hot">🔥 Hot</option>
          <option value="warm">🌡 Warm</option>
          <option value="cold">💧 Cold</option>
        </select>
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer" }}>
          <option value="all">All Stages</option>
          {stages.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Lead Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(lead => (
          <Card key={lead.id} style={{ padding: "16px 20px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1.5fr 1.2fr 1fr 1fr auto", alignItems: "center", gap: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{lead.company}</span>
                  <Badge type={lead.type} />
                </div>
                <span style={{ color: T.muted, fontSize: 12 }}>{lead.contact} · {lead.customerType}</span>
              </div>
              <div>
                <StageBadge stage={lead.stage} />
                <p style={{ color: T.muted, fontSize: 11, margin: "4px 0 0" }}>{lead.product}</p>
              </div>
              <div>
                <p style={{ color: T.accent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", margin: 0, fontSize: 14 }}>{fmt(lead.value)}</p>
                <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{lead.location}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Last Contact</p>
                <p style={{ color: T.text, fontSize: 12, margin: "2px 0 0", fontWeight: 500 }}>{lead.lastContact}</p>
              </div>
              <div>
                <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Follow-up</p>
                <p style={{ color: lead.nextFollowUp && new Date(lead.nextFollowUp) <= new Date() ? T.hot : T.text, fontSize: 12, margin: "2px 0 0", fontWeight: 500 }}>
                  {lead.nextFollowUp || "—"}
                </p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(lead)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.muted }}>
                  <Edit3 size={13} />
                </button>
                <button onClick={() => deleteLead(lead.id)} style={{ background: T.hotDim, border: `1px solid ${T.hot}30`, borderRadius: 6, padding: "6px 10px", cursor: "pointer", color: T.hot }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            {lead.notes && <p style={{ color: T.muted, fontSize: 12, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${T.border}`, margin: "10px 0 0" }}>📝 {lead.notes}</p>}
          </Card>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "#000a", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <Card style={{ width: 600, maxHeight: "90vh", overflow: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ color: T.text, margin: 0, fontSize: 18 }}>{selected ? "Edit Lead" : "Add New Lead"}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[["company", "Company Name"], ["contact", "Contact Person"], ["phone", "Phone"], ["email", "Email"], ["location", "City / Location"], ["product", "Product / Service"]].map(([key, label]) => (
                <div key={key}>
                  <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>{label}</label>
                  <input value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
                </div>
              ))}
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Deal Value (₹)</label>
                <input type="number" value={form.value || ""} onChange={e => setForm({ ...form, value: +e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Lead Type</label>
                <select value={form.type || "warm"} onChange={e => setForm({ ...form, type: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none" }}>
                  <option value="hot">🔥 Hot</option>
                  <option value="warm">🌡 Warm</option>
                  <option value="cold">💧 Cold</option>
                </select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Stage</label>
                <select value={form.stage || "Inquiry / Lead"} onChange={e => setForm({ ...form, stage: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none" }}>
                  {stages.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Customer Type</label>
                <select value={form.customerType || ""} onChange={e => setForm({ ...form, customerType: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none" }}>
                  {["Contractors & Builders", "Government / Municipality", "Real Estate Developer", "Architects & Engineers", "Large Manufacturing Industry"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Next Follow-up</label>
                <input type="date" value={form.nextFollowUp || ""} onChange={e => setForm({ ...form, nextFollowUp: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Notes</label>
                <textarea value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 20px", cursor: "pointer", color: T.text, fontSize: 13 }}>Cancel</button>
              <button onClick={saveForm} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "9px 24px", cursor: "pointer", color: "#000", fontWeight: 700, fontSize: 13 }}>Save Lead</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ─── TASKS ────────────────────────────────────────────────────────────────────
const Tasks = ({ tasks, setTasks }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const priorityColor = { high: T.hot, medium: T.warm, low: T.cold };

  const toggle = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const del = (id) => setTasks(tasks.filter(t => t.id !== id));

  const save = () => {
    setTasks([...tasks, { ...form, id: Date.now(), done: false }]);
    setShowModal(false); setForm({});
  };

  const pending = tasks.filter(t => !t.done).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const done = tasks.filter(t => t.done);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Follow-up Tasks</h2>
          <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{pending.length} pending · {pending.filter(t => new Date(t.dueDate) < new Date()).length} overdue</p>
        </div>
        <button onClick={() => { setForm({}); setShowModal(true); }} style={{ display: "flex", alignItems: "center", gap: 8, background: T.accent, color: "#000", border: "none", borderRadius: 8, padding: "9px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
          <Plus size={16} /> Add Task
        </button>
      </div>

      {/* Pending */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: T.muted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Pending Tasks</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {pending.map(task => {
            const overdue = new Date(task.dueDate) < new Date();
            return (
              <Card key={task.id} style={{ padding: "14px 18px", borderLeft: `3px solid ${priorityColor[task.priority] || T.muted}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button onClick={() => toggle(task.id)} style={{ background: T.greenDim, border: `1px solid ${T.green}40`, borderRadius: "50%", width: 26, height: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CheckCircle size={14} color={T.green} />
                    </button>
                    <div>
                      <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{task.title}</p>
                      <p style={{ color: T.muted, fontSize: 12, margin: "2px 0 0" }}>{task.company}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ color: overdue ? T.hot : T.muted, fontSize: 12, fontWeight: overdue ? 700 : 400 }}>
                        {overdue ? "⚠️ Overdue: " : "Due: "}{task.dueDate}
                      </span>
                    </div>
                    <span style={{ color: priorityColor[task.priority], fontSize: 11, fontWeight: 700, textTransform: "uppercase", background: `${priorityColor[task.priority]}20`, padding: "2px 8px", borderRadius: 20 }}>{task.priority}</span>
                    <button onClick={() => del(task.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Trash2 size={13} /></button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Done */}
      {done.length > 0 && (
        <div>
          <p style={{ color: T.muted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Completed</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, opacity: 0.6 }}>
            {done.map(task => (
              <Card key={task.id} style={{ padding: "12px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button onClick={() => toggle(task.id)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: "50%", width: 26, height: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CheckCircle size={14} color={T.muted} />
                    </button>
                    <p style={{ color: T.muted, fontSize: 13, textDecoration: "line-through", margin: 0 }}>{task.title}</p>
                  </div>
                  <button onClick={() => del(task.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><Trash2 size={13} /></button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "#000a", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <Card style={{ width: 480, padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ color: T.text, margin: 0 }}>Add Task</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={20} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Task Title</label>
                <input value={form.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Company</label>
                <input value={form.company || ""} onChange={e => setForm({ ...form, company: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Due Date</label>
                  <input type="date" value={form.dueDate || ""} onChange={e => setForm({ ...form, dueDate: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 12, display: "block", marginBottom: 6 }}>Priority</label>
                  <select value={form.priority || "medium"} onChange={e => setForm({ ...form, priority: e.target.value })} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, outline: "none" }}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 20, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 20px", cursor: "pointer", color: T.text, fontSize: 13 }}>Cancel</button>
              <button onClick={save} style={{ background: T.accent, border: "none", borderRadius: 8, padding: "9px 24px", cursor: "pointer", color: "#000", fontWeight: 700, fontSize: 13 }}>Add Task</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ─── QUOTATIONS ───────────────────────────────────────────────────────────────
const Quotations = ({ quotations }) => {
  const statusColor = { "Pending": T.warm, "Under Review": T.cold, "Negotiating": T.accent, "Accepted": T.green, "Rejected": T.hot };
  const total = quotations.reduce((s, q) => s + q.total, 0);
  const accepted = quotations.filter(q => q.status === "Accepted").reduce((s, q) => s + q.total, 0);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Quotation Tracker</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>Total quoted: {fmt(total)} · Accepted: {fmt(accepted)}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total Quoted", value: fmt(total), color: T.accent },
          { label: "Accepted", value: fmt(accepted), color: T.green },
          { label: "Pending Decision", value: quotations.filter(q => ["Pending", "Under Review", "Negotiating"].includes(q.status)).length, color: T.warm },
          { label: "Conversion Rate", value: `${Math.round(accepted / total * 100)}%`, color: T.purple },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 20px" }}>
            <p style={{ color: T.muted, fontSize: 12, margin: 0 }}>{s.label}</p>
            <p style={{ color: s.color, fontSize: 22, fontWeight: 700, margin: "6px 0 0", fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              {["Quote ID", "Company", "Product", "Qty", "Rate", "Total", "Status", "Date", "Valid Till"].map(h => (
                <th key={h} style={{ padding: "12px 16px", color: T.muted, fontSize: 11, fontWeight: 600, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quotations.map((q, i) => (
              <tr key={q.id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? "transparent" : "#ffffff04" }}>
                <td style={{ padding: "12px 16px", color: T.accent, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>{q.id}</td>
                <td style={{ padding: "12px 16px", color: T.text, fontSize: 13, fontWeight: 600 }}>{q.company}</td>
                <td style={{ padding: "12px 16px", color: T.muted, fontSize: 12 }}>{q.product}</td>
                <td style={{ padding: "12px 16px", color: T.text, fontSize: 12 }}>{q.qty}</td>
                <td style={{ padding: "12px 16px", color: T.text, fontSize: 12 }}>{fmt(q.rate)}</td>
                <td style={{ padding: "12px 16px", color: T.accent, fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(q.total)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ color: statusColor[q.status], background: `${statusColor[q.status]}18`, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{q.status}</span>
                </td>
                <td style={{ padding: "12px 16px", color: T.muted, fontSize: 12 }}>{q.date}</td>
                <td style={{ padding: "12px 16px", color: q.validTill && new Date(q.validTill) < new Date() ? T.hot : T.muted, fontSize: 12 }}>{q.validTill}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
const Payments = ({ payments }) => {
  const received = payments.filter(p => p.status === "Received").reduce((s, p) => s + p.amount, 0);
  const pending = payments.filter(p => p.status === "Pending").reduce((s, p) => s + p.amount, 0);
  const statusColor = { "Received": T.green, "Pending": T.warm, "Awaiting PO": T.cold };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Payment & Invoice Tracker</h2>
        <p style={{ color: T.muted, fontSize: 13, margin: "4px 0 0" }}>{payments.length} invoices tracked</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.green}` }}>
          <p style={{ color: T.muted, fontSize: 12, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Received</p>
          <p style={{ color: T.green, fontSize: 28, fontWeight: 700, margin: "8px 0 0", fontFamily: "'JetBrains Mono', monospace" }}>{fmt(received)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.warm}` }}>
          <p style={{ color: T.muted, fontSize: 12, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Pending Collection</p>
          <p style={{ color: T.warm, fontSize: 28, fontWeight: 700, margin: "8px 0 0", fontFamily: "'JetBrains Mono', monospace" }}>{fmt(pending)}</p>
        </Card>
        <Card style={{ padding: "20px 24px", borderLeft: `3px solid ${T.cold}` }}>
          <p style={{ color: T.muted, fontSize: 12, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Total Invoiced</p>
          <p style={{ color: T.cold, fontSize: 28, fontWeight: 700, margin: "8px 0 0", fontFamily: "'JetBrains Mono', monospace" }}>{fmt(received + pending)}</p>
        </Card>
      </div>

      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              {["Invoice ID", "Company", "Type", "Amount", "Status", "Received On", "Due Date"].map(h => (
                <th key={h} style={{ padding: "12px 16px", color: T.muted, fontSize: 11, fontWeight: 600, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${T.border}`, background: i % 2 === 0 ? "transparent" : "#ffffff04" }}>
                <td style={{ padding: "12px 16px", color: T.accent, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>{p.id}</td>
                <td style={{ padding: "12px 16px", color: T.text, fontSize: 13, fontWeight: 600 }}>{p.company}</td>
                <td style={{ padding: "12px 16px", color: T.muted, fontSize: 12 }}>{p.type}</td>
                <td style={{ padding: "12px 16px", color: T.text, fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(p.amount)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ color: statusColor[p.status], background: `${statusColor[p.status]}18`, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{p.status}</span>
                </td>
                <td style={{ padding: "12px 16px", color: T.muted, fontSize: 12 }}>{p.date || "—"}</td>
                <td style={{ padding: "12px 16px", color: p.dueDate && new Date(p.dueDate) < new Date() && p.status !== "Received" ? T.hot : T.muted, fontSize: 12 }}>{p.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ─── REPORTS ──────────────────────────────────────────────────────────────────
const Reports = ({ leads, payments }) => {
  const byType = [
    { name: "Hot", value: leads.filter(l => l.type === "hot").length, color: T.hot },
    { name: "Warm", value: leads.filter(l => l.type === "warm").length, color: T.warm },
    { name: "Cold", value: leads.filter(l => l.type === "cold").length, color: T.cold },
  ];

  const topLeads = [...leads].sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: T.text, fontSize: 20, fontWeight: 700, margin: "0 0 24px" }}>Reports & Analytics</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Monthly Revenue (₹)</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
              <XAxis dataKey="month" stroke={T.muted} tick={{ fontSize: 11 }} />
              <YAxis stroke={T.muted} tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000000).toFixed(0)}M`} />
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} formatter={v => [fmt(v)]} />
              <Legend />
              <Bar dataKey="received" name="Received" fill={T.green} radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill={T.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Lead Temperature Distribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={byType} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {byType.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 8 }}>
            {byType.map(d => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color }} />
                <span style={{ color: T.muted, fontSize: 12 }}>{d.name}: <strong style={{ color: d.color }}>{d.value}</strong></span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Top Deals by Value</p>
          {topLeads.map((l, i) => (
            <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 4 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: T.muted, fontWeight: 700, fontSize: 16, width: 24 }}>#{i + 1}</span>
                <div>
                  <p style={{ color: T.text, fontSize: 13, fontWeight: 600, margin: 0 }}>{l.company}</p>
                  <p style={{ color: T.muted, fontSize: 11, margin: "2px 0 0" }}>{l.stage}</p>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: T.accent, fontSize: 14, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", margin: 0 }}>{fmt(l.value)}</p>
                <Badge type={l.type} />
              </div>
            </div>
          ))}
        </Card>

        <Card style={{ padding: 20 }}>
          <p style={{ color: T.text, fontWeight: 600, margin: "0 0 16px", fontSize: 14 }}>Pipeline Stage Summary</p>
          {pipelineData.map((s) => (
            <div key={s.stage} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: T.text, fontSize: 12 }}>{s.stage}</span>
                <span style={{ color: T.muted, fontSize: 12 }}>{fmt(s.value)} · {s.count} deal{s.count > 1 ? "s" : ""}</span>
              </div>
              <div style={{ height: 6, background: T.surface, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.round(s.value / 40000000 * 100)}%`, background: stageColors[Object.keys(stageColors)[pipelineData.indexOf(s)]], borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [leads, setLeads] = useState(initialLeads);
  const [tasks, setTasks] = useState(initialTasks);
  const quotations = initialQuotations;
  const payments = initialPayments;

  const navItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "leads", icon: TrendingUp, label: "Leads & Deals" },
    { id: "tasks", icon: CheckSquare, label: "Follow-up Tasks" },
    { id: "quotations", icon: FileText, label: "Quotations" },
    { id: "payments", icon: CreditCard, label: "Payments" },
    { id: "reports", icon: BarChart2, label: "Reports" },
  ];

  const overdue = tasks.filter(t => !t.done && new Date(t.dueDate) < new Date()).length;

  return (
    <div style={{ display: "flex", height: "100vh", background: T.bg, fontFamily: "'Sora', sans-serif", overflow: "hidden" }}>
      <FontLoader />

      {/* Sidebar */}
      <div style={{ width: 240, background: T.surface, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ background: T.accent, borderRadius: 8, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Package size={20} color="#000" />
            </div>
            <div>
              <p style={{ color: T.text, fontWeight: 700, fontSize: 14, margin: 0 }}>Precast CRM</p>
              <p style={{ color: T.muted, fontSize: 11, margin: 0 }}>Manufacturing Suite</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1 }}>
          {navItems.map(({ id, icon: Icon, label }) => {
            const active = page === id;
            return (
              <button key={id} onClick={() => setPage(id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, background: active ? T.accentDim : "transparent", color: active ? T.accent : T.muted, fontWeight: active ? 600 : 400, fontSize: 13, textAlign: "left", position: "relative" }}>
                <Icon size={17} />
                {label}
                {id === "tasks" && overdue > 0 && (
                  <span style={{ marginLeft: "auto", background: T.hot, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "1px 6px" }}>{overdue}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pipeline Summary */}
        <div style={{ padding: "16px 20px", borderTop: `1px solid ${T.border}` }}>
          <p style={{ color: T.muted, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Lead Health</p>
          <div style={{ display: "flex", gap: 8 }}>
            {[{ type: "hot", n: leads.filter(l => l.type === "hot").length }, { type: "warm", n: leads.filter(l => l.type === "warm").length }, { type: "cold", n: leads.filter(l => l.type === "cold").length }].map(({ type, n }) => {
              const cfg = leadTypeConfig[type];
              return (
                <div key={type} style={{ flex: 1, background: cfg.bg, borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
                  <p style={{ color: cfg.color, fontWeight: 700, fontSize: 18, margin: 0, fontFamily: "'JetBrains Mono', monospace" }}>{n}</p>
                  <p style={{ color: cfg.color, fontSize: 10, margin: 0, opacity: 0.8 }}>{cfg.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {page === "dashboard" && <Dashboard leads={leads} tasks={tasks} payments={payments} quotations={quotations} />}
        {page === "leads" && <Leads leads={leads} setLeads={setLeads} />}
        {page === "tasks" && <Tasks tasks={tasks} setTasks={setTasks} />}
        {page === "quotations" && <Quotations quotations={quotations} />}
        {page === "payments" && <Payments payments={payments} />}
        {page === "reports" && <Reports leads={leads} payments={payments} />}
      </div>
    </div>
  );
}
