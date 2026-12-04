"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/demo-state";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function SettingsPage() {
  const { account, history, clear, logout } = useDemo();
  const [count, setCount] = useState("16");
  const router = useRouter();

  useEffect(() => {
    if (!account) return;
    try {
      const raw = localStorage.getItem(`digitgan-prefs-${account.id}`);
      if (raw) {
        const saved = JSON.parse(raw) as { count?: number };
        if (Number.isInteger(saved.count)) setCount(String(saved.count));
      }
    } catch { /* Ignore invalid local preferences. */ }
  }, [account]);

  function update(value: string) {
    const next = Math.max(1, Math.min(64, Number(value) || 1));
    setCount(String(next));
    if (account) localStorage.setItem(`digitgan-prefs-${account.id}`, JSON.stringify({ count: next }));
  }

  return <main className="max-w-4xl mx-auto w-full p-6 sm:p-8"><h1 className="text-3xl font-bold text-slate-100">Settings</h1><p className="text-slate-400 mt-2">Manage your profile and generation preferences.</p><div className="grid gap-5 mt-7">
    <Card padding="lg"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-100">Appearance</h2><p className="text-sm text-slate-500 mt-1">Choose a theme for this browser.</p></div><ThemeToggle/></div></Card>
    <Card padding="lg"><h2 className="font-semibold text-slate-100">Profile</h2><p className="text-sm text-slate-400 mt-3">{account?`${account.name} · ${account.email}`:"Guest workspace"}</p><p className="text-xs text-slate-500 mt-2">Demo authentication is stored locally in this browser.</p></Card>
    <Card padding="lg"><h2 className="font-semibold text-slate-100">Generation preferences</h2><label className="block max-w-xs text-sm text-slate-400 mt-4">Default image count<input type="number" min="1" max="64" value={count} onChange={event=>update(event.target.value)} className="block w-full mt-2 rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"/><span className="block text-xs text-slate-500 mt-1">Choose 1–64 samples. Default is 16.</span></label></Card>
    <Card padding="lg" className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold text-slate-100">Recent generation history</h2><p className="text-sm text-slate-400 mt-1">{history.length} of 5 results saved in browser storage.</p></div><Button variant="outline" disabled={!history.length} onClick={()=>{if(window.confirm("Clear saved generations?"))clear();}}>Clear history</Button></Card>
    <Card padding="lg" className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold text-slate-100">Sign out</h2><p className="text-sm text-slate-400 mt-1">End your current demo session.</p></div><Button variant="outline" onClick={()=>{logout();router.push("/");}}>Log out</Button></Card>
    <Card padding="lg"><h2 className="font-semibold text-slate-100">About this demo</h2><p className="text-sm text-slate-400 mt-2">DigitGAN uses a pretrained, unconditional MNIST DCGAN through the FastAPI backend. Prompt text only sets the requested sample count; it does not condition the generated digits.</p></Card>
  </div></main>;
}
