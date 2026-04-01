import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { clearToken, getUser } from "../lib/auth";
import Button from "../components/Button";
import Input from "../components/Input";
import Select from "../components/Select";
import Toast from "../components/Toast";
import StatusBadge from "../components/StatusBadge";
import { LogOut, Plus, Sparkles, Users, AlertTriangle, Send } from "lucide-react";

function Modal({ open, title, children, onClose }){
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-3xl rounded-panel glass overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="text-lg font-semibold">{title}</div>
          <button onClick={onClose} className="text-slate-300 hover:text-white">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export default function Dashboard(){
  const user = getUser();
  const isAdmin = user?.role === "admin";

  const [me, setMe] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [toast, setToast] = useState(null);
  const notify = (title, message="") => { setToast({ title, message }); setTimeout(()=>setToast(null), 3200); };

  const fetchAll = async () => {
    try{
      const [my, all] = await Promise.all([
        api.get("/tenants/me"),
        isAdmin ? api.get("/tenants") : Promise.resolve({ data: [] })
      ]);
      setMe(my.data);
      setTenants(all.data);
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  useEffect(()=>{ fetchAll(); }, []);

  const logout = async () => {
    try{ await api.post("/auth/logout", {}); }catch{}
    clearToken();
    window.location.href = "/login";
  };

  const stats = useMemo(() => {
    const total = tenants.length;
    const unpaid = tenants.filter(t => t.paymentStatus!=="paid").length;
    const overdue = tenants.filter(t => t.paymentStatus==="overdue").length;
    return { total, unpaid, overdue };
  }, [tenants]);

  // Admin add tenant data
  const [openTenant, setOpenTenant] = useState(false);
  const [tForm, setTForm] = useState({ email:"", roomNo:"101", monthlyRent:6000, dueAmount:6000, paymentStatus:"unpaid", issueNotes:"" });

  const saveTenant = async (e) => {
    e.preventDefault();
    try{
      await api.post("/tenants", tForm);
      notify("Saved","Tenant updated with AI reminder + issue summary");
      setOpenTenant(false);
      setTForm({ email:"", roomNo:"101", monthlyRent:6000, dueAmount:6000, paymentStatus:"unpaid", issueNotes:"" });
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  const sendReminder = async (id) => {
    try{
      const res = await api.post(`/tenants/${id}/reminder`, {});
      notify("Reminder", res.data.message || "Sent");
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="rounded-panel glass p-6 md:p-8">
          <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-sm text-slate-200">
                <Sparkles size={16} />
                PG Management System
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-3 tracking-tight">
                Rent & Tenant Dashboard
              </h1>
              <p className="text-slate-300 mt-2">
                Logged in as <span className="font-semibold">{user?.name}</span> ({user?.role})
              </p>
            </div>

            <div className="flex gap-2 flex-wrap">
              {isAdmin ? <Button onClick={()=>setOpenTenant(true)}><Plus size={18}/> Add/Update Tenant</Button> : null}
              <Button variant="secondary" onClick={logout}><LogOut size={18}/> Logout</Button>
            </div>
          </div>
        </div>

        {!isAdmin ? (
          <div className="mt-6 rounded-panel glass p-6">
            <h2 className="text-xl font-extrabold">My Details</h2>
            <div className="mt-4 grid md:grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Room</div>
                <div className="text-lg font-bold mt-1">{me?.roomNo || "-"}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Payment Status</div>
                <div className="mt-2"><StatusBadge status={me?.paymentStatus || "unpaid"} /></div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Monthly Rent</div>
                <div className="text-lg font-bold mt-1">₹{me?.monthlyRent || 0}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Due Amount</div>
                <div className="text-lg font-bold mt-1">₹{me?.dueAmount || 0}</div>
              </div>
            </div>

            {me?.aiReminder ? (
              <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <div className="text-sm font-semibold">🤖 AI Payment Reminder</div>
                <div className="text-sm mt-2 text-slate-200 whitespace-pre-wrap">{me.aiReminder}</div>
              </div>
            ) : null}

            {me?.aiIssueSummary ? (
              <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <div className="text-sm font-semibold">📝 Issue Summary</div>
                <div className="text-sm mt-2 text-slate-200 whitespace-pre-wrap">{me.aiIssueSummary}</div>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-2xl glass p-5">
                <div className="text-xs text-slate-400 inline-flex items-center gap-2"><Users size={16}/> Total Tenants</div>
                <div className="text-3xl font-extrabold mt-2">{stats.total}</div>
              </div>
              <div className="rounded-2xl glass p-5">
                <div className="text-xs text-slate-400 inline-flex items-center gap-2"><AlertTriangle size={16}/> Unpaid</div>
                <div className="text-3xl font-extrabold mt-2">{stats.unpaid}</div>
              </div>
              <div className="rounded-2xl glass p-5">
                <div className="text-xs text-slate-400 inline-flex items-center gap-2"><AlertTriangle size={16}/> Overdue</div>
                <div className="text-3xl font-extrabold mt-2">{stats.overdue}</div>
              </div>
            </div>

            <div className="mt-5 rounded-panel glass p-6">
              <h2 className="text-xl font-extrabold">Tenants</h2>
              <div className="mt-4 grid gap-3">
                {tenants.length===0 ? <div className="text-slate-400">No tenant records.</div> : null}
                {tenants.map(t => (
                  <div key={t._id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-bold">{t.user?.name} • {t.user?.email}</div>
                        <div className="text-xs text-slate-400 mt-1">Room {t.roomNo} • Rent ₹{t.monthlyRent} • Due ₹{t.dueAmount}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={t.paymentStatus} />
                        <button onClick={()=>sendReminder(t._id)} className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 font-semibold inline-flex items-center gap-2">
                          <Send size={16}/> Reminder
                        </button>
                      </div>
                    </div>

                    {t.aiReminder ? <div className="mt-3 text-sm text-slate-200 whitespace-pre-wrap border-t border-white/10 pt-3"><b>AI Reminder:</b> {t.aiReminder}</div> : null}
                    {t.aiIssueSummary ? <div className="mt-2 text-sm text-slate-200 whitespace-pre-wrap"><b>Issue Summary:</b> {t.aiIssueSummary}</div> : null}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <Modal open={openTenant} title="Add / Update Tenant (Admin)" onClose={()=>setOpenTenant(false)}>
          <form onSubmit={saveTenant} className="grid md:grid-cols-2 gap-4">
            <Input label="Tenant Email" required value={tForm.email} onChange={(e)=>setTForm(f=>({...f,email:e.target.value}))} placeholder="tenant@example.com" />
            <Input label="Room No" value={tForm.roomNo} onChange={(e)=>setTForm(f=>({...f,roomNo:e.target.value}))} />
            <Input label="Monthly Rent (₹)" type="number" value={tForm.monthlyRent} onChange={(e)=>setTForm(f=>({...f,monthlyRent:Number(e.target.value)}))} />
            <Input label="Due Amount (₹)" type="number" value={tForm.dueAmount} onChange={(e)=>setTForm(f=>({...f,dueAmount:Number(e.target.value)}))} />
            <Select label="Payment Status" value={tForm.paymentStatus} onChange={(e)=>setTForm(f=>({...f,paymentStatus:e.target.value}))}>
              <option>paid</option>
              <option>unpaid</option>
              <option>overdue</option>
            </Select>
            <Input label="Issue Notes (optional)" value={tForm.issueNotes} onChange={(e)=>setTForm(f=>({...f,issueNotes:e.target.value}))} placeholder="WiFi issue / plumbing etc" />
            <div className="flex items-end justify-end gap-2 md:col-span-2">
              <Button type="button" variant="secondary" onClick={()=>setOpenTenant(false)}>Cancel</Button>
              <Button type="submit">Save + AI</Button>
            </div>
          </form>
        </Modal>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
