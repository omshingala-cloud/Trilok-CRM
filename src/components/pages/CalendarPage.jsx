import { useState, Fragment } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Users, PhoneCall, Bell, MapPin, Truck, Tag } from "lucide-react";
import { T, S } from "../../theme.js";
import { Card, Input, Btn } from "../shared/UIComponents.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { getSalesTeam } from "../../utils/helpers.js";
import { executeWorkflows } from "../../utils/workflows.js";
import { MODAL_Z_INDEX } from "../../constants.js";

// ── CALENDAR PAGE ─────────────────────────────────────────────────────────────
const EVENT_TYPES = {
  meeting: { label: "Meeting", color: "#1a8cff", icon: Users },
  call: { label: "Call", color: "#00d97e", icon: PhoneCall },
  followup: { label: "Follow-up", color: "#ff8c00", icon: Bell },
  sitevisit: { label: "Site Visit", color: "#9b5de5", icon: MapPin },
  delivery: { label: "Delivery", color: "#00c8e0", icon: Truck },
  custom: { label: "Custom", color: "#6b8aaa", icon: Tag },
};

const getDaysInMonth = (year, month) => {
  const first = new Date(year, month, 1);
  const startDay = (first.getDay() + 6) % 7; // Monday=0
  const days = [];
  for (let i = -startDay; i < 42 - startDay; i++) { days.push(new Date(year, month, 1 + i)); }
  return days;
};

const getWeekDays = (date) => {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  const mon = new Date(d); mon.setDate(d.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => { const dd = new Date(mon); dd.setDate(mon.getDate() + i); return dd; });
};

const expandRecurring = (events, rangeStart, rangeEnd) => {
  const result = [];
  events.forEach(ev => {
    if (!ev.recurrence) { result.push(ev); return; }
    const start = new Date(ev.start);
    const end = ev.recurrence.endDate ? new Date(ev.recurrence.endDate) : rangeEnd;
    const dur = new Date(ev.end).getTime() - start.getTime();
    let cur = new Date(start);
    while (cur <= end && cur <= rangeEnd) {
      if (cur >= rangeStart) {
        result.push({ ...ev, start: cur.toISOString(), end: new Date(cur.getTime() + dur).toISOString(), isRecurrenceInstance: true, originalId: ev.id });
      }
      if (ev.recurrence.freq === "daily") cur.setDate(cur.getDate() + (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === "weekly") cur.setDate(cur.getDate() + 7 * (ev.recurrence.interval || 1));
      else if (ev.recurrence.freq === "monthly") cur.setMonth(cur.getMonth() + (ev.recurrence.interval || 1));
      else break;
    }
  });
  return result;
};

const isSameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const CalendarPage = ({ calendarEvents, setCalendarEvents, leads }) => {
  const { currentUser, canEdit } = useAuth();
  const toast = useToast();
  const [viewMode, setViewMode] = useState("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [filterTeam, setFilterTeam] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const team = getSalesTeam();

  const [form, setForm] = useState({});
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const openNew = (startDate) => {
    const dt = startDate || new Date();
    setForm({ title: "", type: "meeting", start: dt.toISOString().slice(0, 16), end: new Date(dt.getTime() + 3600000).toISOString().slice(0, 16), allDay: false, assignedTo: currentUser.username, linkedType: "", linkedLabel: "", recurrence: null, notes: "", color: "" });
    setEditingEvent(null); setShowModal(true);
  };
  const openEdit = (ev) => {
    setForm({ ...ev, start: (ev.start || "").slice(0, 16), end: (ev.end || "").slice(0, 16), linkedType: ev.linkedEntity?.type || "", linkedLabel: ev.linkedEntity?.label || "", recurrence: ev.recurrence || null });
    setEditingEvent(ev); setShowModal(true);
  };
  const saveEvent = () => {
    if (!form.title.trim()) { toast?.showToast("Title required", "error"); return; }
    const ev = { ...form, id: editingEvent?.id || Date.now(), linkedEntity: form.linkedType ? { type: form.linkedType, label: form.linkedLabel } : null, createdBy: currentUser.username, createdAt: editingEvent?.createdAt || new Date().toISOString() };
    delete ev.linkedType; delete ev.linkedLabel;
    if (editingEvent) {
      setCalendarEvents(prev => prev.map(e => e.id === editingEvent.id ? ev : e));
      toast?.showToast("Event updated", "success");
    } else {
      setCalendarEvents(prev => [...prev, ev]);
      toast?.showToast("Event created", "success");
      if (ev.type === "sitevisit") executeWorkflows("sitevisit_scheduled", { company: ev.linkedEntity?.label || ev.title, contact: "", date: ev.start?.slice(0, 10), salesperson: team.find(t => t.id === ev.assignedTo)?.name || "" }, toast?.showToast);
      if (ev.type === "delivery") executeWorkflows("delivery_scheduled", { company: ev.linkedEntity?.label || ev.title, date: ev.start?.slice(0, 10) }, toast?.showToast);
    }
    setShowModal(false);
  };
  const deleteEvent = (id) => { setCalendarEvents(prev => prev.filter(e => e.id !== id)); toast?.showToast("Event deleted", "success"); setShowModal(false); };

  const rangeStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const rangeEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0);
  const expanded = expandRecurring(calendarEvents.filter(ev => {
    if (filterTeam !== "all" && ev.assignedTo !== filterTeam) return false;
    if (filterType !== "all" && ev.type !== filterType) return false;
    return true;
  }), rangeStart, rangeEnd);

  const eventsForDate = (date) => expanded.filter(ev => isSameDay(new Date(ev.start), date));
  const evtColor = (ev) => ev.color || EVENT_TYPES[ev.type]?.color || T.accent;

  const prev = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() - 1);
    else if (viewMode === "week") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };
  const next = () => {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() + 1);
    else if (viewMode === "week") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const today = new Date();
  const monthDays = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const weekDays = getWeekDays(currentDate);
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Agenda: next 30 days of events sorted
  const agendaStart = new Date(today); agendaStart.setHours(0, 0, 0, 0);
  const agendaEnd = new Date(today); agendaEnd.setDate(agendaEnd.getDate() + 30);
  const agendaEvents = expandRecurring(calendarEvents.filter(ev => {
    if (filterTeam !== "all" && ev.assignedTo !== filterTeam) return false;
    if (filterType !== "all" && ev.type !== filterType) return false;
    return true;
  }), agendaStart, agendaEnd).filter(ev => new Date(ev.start) >= agendaStart).sort((a, b) => new Date(a.start) - new Date(b.start));

  return (
    <div style={{ padding: 24 }}>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 style={{ color: T.text, fontSize: 20, fontWeight: 800, margin: 0 }}>Calendar</h2>
          <button onClick={() => setCurrentDate(new Date())} style={{ background: T.accentDim, border: `1px solid ${T.accent}30`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 700, fontFamily: "inherit" }}>Today</button>
          <button onClick={prev} aria-label="Back" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: T.text }}><ChevronLeft size={16} /></button>
          <button onClick={next} aria-label="Forward" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: T.text }}><ChevronRight size={16} /></button>
          <span style={{ color: T.text, fontSize: 16, fontWeight: 700 }}>{currentDate.toLocaleString("en-IN", viewMode === "month" ? { month: "long", year: "numeric" } : viewMode === "day" ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { month: "long", year: "numeric" })}</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {["month", "week", "day", "agenda"].map(v => (
            <button key={v} onClick={() => setViewMode(v)} style={{ background: viewMode === v ? T.accent : T.surface, border: `1px solid ${viewMode === v ? T.accent : T.border}`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: viewMode === v ? "#fff" : T.text, fontSize: 11, fontWeight: 600, fontFamily: "inherit", textTransform: "capitalize" }}>{v}</button>
          ))}
          <select value={filterTeam} onChange={e => setFilterTeam(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 10px", color: T.text, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <option value="all">All Team</option>
            {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 10px", color: T.text, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
            <option value="all">All Types</option>
            {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          {canEdit("calendar") && <Btn onClick={() => openNew()}><Plus size={14} /> New Event</Btn>}
        </div>
      </div>

      {/* Month View */}
      {viewMode === "month" && (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
            {dayNames.map(d => <div key={d} style={{ padding: "8px 0", textAlign: "center", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", borderBottom: `1px solid ${T.border}`, background: T.surface }}>{d}</div>)}
            {monthDays.map((day, i) => {
              const isCurrentMonth = day.getMonth() === currentDate.getMonth();
              const isToday = isSameDay(day, today);
              const dayEvts = eventsForDate(day);
              return (
                <div key={i} onClick={() => { setCurrentDate(day); setViewMode("day"); }} style={{ minHeight: 90, padding: 4, borderRight: (i + 1) % 7 !== 0 ? `1px solid ${T.border}20` : "none", borderBottom: `1px solid ${T.border}20`, cursor: "pointer", background: isToday ? `${T.accent}08` : "transparent" }}>
                  <div style={{ fontSize: 12, fontWeight: isToday ? 800 : 500, color: isCurrentMonth ? (isToday ? T.accent : T.text) : `${T.muted}60`, textAlign: "right", padding: "2px 4px" }}>
                    {isToday ? <span style={{ background: T.accent, color: "#fff", borderRadius: "50%", width: 22, height: 22, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>{day.getDate()}</span> : day.getDate()}
                  </div>
                  {dayEvts.slice(0, 3).map((ev, j) => (
                    <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ background: `${evtColor(ev)}25`, color: evtColor(ev), fontSize: 9, padding: "1px 4px", borderRadius: 3, marginBottom: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontWeight: 600, borderLeft: `2px solid ${evtColor(ev)}`, cursor: "pointer" }}>{ev.title}</div>
                  ))}
                  {dayEvts.length > 3 && <div style={{ fontSize: 9, color: T.muted, textAlign: "center" }}>+{dayEvts.length - 3} more</div>}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Week View */}
      {viewMode === "week" && (
        <Card style={{ padding: 0, overflow: "auto", maxHeight: "70vh" }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(7, 1fr)" }}>
            <div style={{ padding: 8, borderBottom: `1px solid ${T.border}`, background: T.surface }} />
            {weekDays.map((d, i) => (
              <div key={i} style={{ padding: 8, textAlign: "center", fontSize: 11, fontWeight: 700, color: isSameDay(d, today) ? T.accent : T.muted, borderBottom: `1px solid ${T.border}`, background: T.surface }}>
                {dayNames[i]}<br/><span style={{ fontSize: 16, fontWeight: 800, color: isSameDay(d, today) ? T.accent : T.text }}>{d.getDate()}</span>
              </div>
            ))}
            {Array.from({ length: 12 }, (_, h) => h + 7).map(hour => (
              <Fragment key={hour}>
                <div style={{ padding: "4px 8px", fontSize: 10, color: T.muted, textAlign: "right", borderRight: `1px solid ${T.border}20`, borderBottom: `1px solid ${T.border}10`, height: 50 }}>{hour}:00</div>
                {weekDays.map((d, di) => {
                  const dayEvts = eventsForDate(d).filter(ev => { const h2 = new Date(ev.start).getHours(); return h2 >= hour && h2 < hour + 1; });
                  return (
                    <div key={di} onClick={() => { const dt = new Date(d); dt.setHours(hour, 0, 0, 0); openNew(dt); }} style={{ borderRight: di < 6 ? `1px solid ${T.border}10` : "none", borderBottom: `1px solid ${T.border}10`, height: 50, padding: 2, cursor: "pointer", position: "relative" }}>
                      {dayEvts.map((ev, j) => (
                        <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ background: `${evtColor(ev)}30`, color: evtColor(ev), fontSize: 9, padding: "2px 4px", borderRadius: 3, borderLeft: `2px solid ${evtColor(ev)}`, fontWeight: 600, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", cursor: "pointer" }}>{ev.title}</div>
                      ))}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </Card>
      )}

      {/* Day View */}
      {viewMode === "day" && (
        <Card style={{ padding: 0, overflow: "auto", maxHeight: "70vh" }}>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, background: T.surface }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{currentDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
          {Array.from({ length: 14 }, (_, h) => h + 7).map(hour => {
            const dayEvts = eventsForDate(currentDate).filter(ev => { const h2 = new Date(ev.start).getHours(); return h2 >= hour && h2 < hour + 1; });
            return (
              <div key={hour} onClick={() => { const dt = new Date(currentDate); dt.setHours(hour, 0, 0, 0); openNew(dt); }} style={{ display: "flex", borderBottom: `1px solid ${T.border}10`, minHeight: 55, cursor: "pointer" }}>
                <div style={{ width: 60, padding: "4px 8px", fontSize: 11, color: T.muted, textAlign: "right", borderRight: `1px solid ${T.border}20`, flexShrink: 0 }}>{hour}:00</div>
                <div style={{ flex: 1, padding: 4 }}>
                  {dayEvts.map((ev, j) => {
                    const member = team.find(m => m.id === ev.assignedTo);
                    return (
                      <div key={j} onClick={e => { e.stopPropagation(); openEdit(ev); }} style={{ display: "flex", alignItems: "center", gap: 8, background: `${evtColor(ev)}15`, border: `1px solid ${evtColor(ev)}30`, borderRadius: 6, padding: "6px 10px", marginBottom: 2, cursor: "pointer" }}>
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: member?.color || T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff", flexShrink: 0 }}>{member?.avatar || "?"}</div>
                        <div style={{ flex: 1 }}>
                          <span style={{ color: evtColor(ev), fontSize: 12, fontWeight: 700 }}>{ev.title}</span>
                          <span style={{ color: T.muted, fontSize: 10, marginLeft: 8 }}>{new Date(ev.start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - {new Date(ev.end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <span style={{ background: `${evtColor(ev)}25`, color: evtColor(ev), padding: "2px 8px", borderRadius: 10, fontSize: 9, fontWeight: 600 }}>{EVENT_TYPES[ev.type]?.label || ev.type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Agenda View */}
      {viewMode === "agenda" && (
        <Card style={{ padding: 16, maxHeight: "70vh", overflow: "auto" }}>
          {agendaEvents.length === 0 ? <p style={{ color: T.muted, textAlign: "center", padding: 32 }}>No upcoming events in the next 30 days.</p> : (
            (() => {
              let lastDate = "";
              return agendaEvents.map((ev, i) => {
                const dateStr = new Date(ev.start).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
                const showHeader = dateStr !== lastDate;
                lastDate = dateStr;
                const member = team.find(m => m.id === ev.assignedTo);
                return (
                  <Fragment key={i}>
                    {showHeader && <div style={{ padding: "10px 0 6px", color: T.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", borderBottom: `1px solid ${T.border}20`, marginTop: i > 0 ? 8 : 0 }}>{dateStr}</div>}
                    <div onClick={() => openEdit(ev)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", borderRadius: 8, cursor: "pointer", background: `${evtColor(ev)}05`, marginBottom: 4 }}>
                      <div style={{ width: 4, height: 36, borderRadius: 2, background: evtColor(ev), flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <span style={{ color: T.text, fontSize: 13, fontWeight: 600 }}>{ev.title}</span>
                        <br/><span style={{ color: T.muted, fontSize: 11 }}>{new Date(ev.start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - {new Date(ev.end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                        {ev.linkedEntity && <span style={{ color: T.accent, fontSize: 10, marginLeft: 8 }}>{ev.linkedEntity.label}</span>}
                      </div>
                      {member && <div style={{ width: 24, height: 24, borderRadius: "50%", background: member.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff" }}>{member.avatar}</div>}
                      <span style={{ background: `${evtColor(ev)}20`, color: evtColor(ev), padding: "2px 8px", borderRadius: 10, fontSize: 9, fontWeight: 600 }}>{EVENT_TYPES[ev.type]?.label}</span>
                    </div>
                  </Fragment>
                );
              });
            })()
          )}
        </Card>
      )}

      {/* Event Modal */}
      {showModal && (
        <div role="dialog" aria-label="Edit calendar event" style={{ position: "fixed", inset: 0, background: "#00000099", display: "flex", alignItems: "center", justifyContent: "center", zIndex: MODAL_Z_INDEX, padding: 20 }} onClick={() => setShowModal(false)}>
          <Card style={{ width: 560, maxHeight: "85vh", overflow: "auto", padding: 24 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ color: T.text, fontSize: 16, fontWeight: 800, margin: 0 }}>{editingEvent ? "Edit Event" : "New Event"}</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted }}><X size={18} /></button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <Input label="Title" value={form.title || ""} onChange={e => f("title", e.target.value)} placeholder="Event title..." />
              <div style={S.grid2}>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Type</label>
                  <select value={form.type || "meeting"} onChange={e => f("type", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Assigned To</label>
                  <select value={form.assignedTo || ""} onChange={e => f("assignedTo", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={S.grid2}>
                <Input label="Start" type="datetime-local" value={form.start || ""} onChange={e => f("start", e.target.value)} />
                <Input label="End" type="datetime-local" value={form.end || ""} onChange={e => f("end", e.target.value)} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, color: T.text, fontSize: 13, cursor: "pointer" }}>
                  <input type="checkbox" checked={form.allDay || false} onChange={e => f("allDay", e.target.checked)} /> All Day
                </label>
              </div>
              <div style={S.grid2}>
                <div>
                  <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Link to Record</label>
                  <select value={form.linkedType || ""} onChange={e => f("linkedType", e.target.value)} style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    <option value="">None</option>
                    <option value="lead">Lead</option><option value="opportunity">Opportunity</option><option value="contact">Contact</option>
                    <option value="quotation">Quotation</option><option value="salesorder">Sales Order</option><option value="order">Order</option>
                  </select>
                </div>
                <Input label="Record Name" value={form.linkedLabel || ""} onChange={e => f("linkedLabel", e.target.value)} placeholder="Company or record..." />
              </div>
              <div>
                <label style={{ color: T.muted, fontSize: 11, display: "block", marginBottom: 4 }}>Recurrence</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <select value={form.recurrence?.freq || ""} onChange={e => f("recurrence", e.target.value ? { freq: e.target.value, interval: 1, endDate: "" } : null)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
                    <option value="">None</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
                  </select>
                  {form.recurrence && <Input label="" type="date" value={form.recurrence.endDate || ""} onChange={e => f("recurrence", { ...form.recurrence, endDate: e.target.value })} placeholder="End date" />}
                </div>
              </div>
              <Input label="Notes" value={form.notes || ""} onChange={e => f("notes", e.target.value)} placeholder="Optional notes..." />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
              {editingEvent && <Btn variant="danger" onClick={() => deleteEvent(editingEvent.id)}>Delete</Btn>}
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={saveEvent}>{editingEvent ? "Save Changes" : "Create Event"}</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
