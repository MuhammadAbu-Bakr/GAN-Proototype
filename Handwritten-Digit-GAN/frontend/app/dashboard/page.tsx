"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, ArrowDownToLine, Images, LoaderCircle, RefreshCw, Settings2, Sparkles, WandSparkles } from "lucide-react";
import { useDemo, type Generation } from "@/lib/demo-state";
import { blobToDataUrl, checkBackend, generatePng } from "@/lib/api";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

function parseCount(prompt: string, fallback: number) {
  const match = prompt.match(/\b(\d+)\b/);
  return match ? Math.max(1, Math.min(64, Number(match[1]))) : fallback;
}

function download(item: Generation) {
  const anchor = document.createElement("a");
  anchor.href = item.image;
  anchor.download = `digitgan-${item.count}-samples.png`;
  anchor.click();
}

export default function DashboardPage() {
  const { account, history, saveGeneration, ready } = useDemo();
  const [count, setCount] = useState(16);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState<boolean | null>(null);
  const [result, setResult] = useState<Generation | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    checkBackend().then(setOnline);
    const id = window.setInterval(() => checkBackend().then(setOnline), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!account) return;
    try {
      const raw = localStorage.getItem(`digitgan-prefs-${account.id}`);
      if (raw) {
        const prefs = JSON.parse(raw) as { count?: number };
        if (Number.isInteger(prefs.count)) setCount(Math.max(1, Math.min(64, prefs.count!)));
      }
    } catch { /* Ignore invalid local preferences. */ }
  }, [account]);

  if (!ready) return <div className="p-8 text-slate-400">Loading your workspace…</div>;
  if (!account) return <div className="max-w-xl mx-auto p-8 text-center"><Sparkles className="mx-auto text-lime-400 mb-4"/><h1 className="text-2xl font-bold text-slate-100">Your digit studio</h1><p className="text-slate-400 mt-2">Sign in to generate samples and keep your recent results.</p><Link href="/auth/login" className="inline-block mt-5"><Button>Sign in</Button></Link><p className="text-sm text-slate-500 mt-3">New here? <Link className="text-lime-400" href="/auth/register">Create an account</Link></p></div>;

  async function submit(nextPrompt = prompt) {
    const requested = parseCount(nextPrompt, count);
    setCount(requested);
    setError("");
    setBusy(true);
    try {
      const blob = await generatePng(requested);
      const image = await blobToDataUrl(blob);
      const item: Generation = {
        id: crypto.randomUUID(), count: requested, image,
        prompt: nextPrompt.trim() || `Generate ${requested} handwritten digits.`,
        createdAt: new Date().toISOString(),
      };
      setResult(item);
      saveGeneration(requested, image, item.prompt);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate images. Check the backend and try again.");
    } finally { setBusy(false); }
  }

  function changeCount(value: number) {
    const next = Math.max(1, Math.min(64, value));
    setCount(next);
    if (account) localStorage.setItem(`digitgan-prefs-${account.id}`, JSON.stringify({ count: next }));
  }

  const shown = result ?? history[0] ?? null;
  return <div className="max-w-6xl mx-auto w-full p-5 sm:p-8 flex flex-col gap-8">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-lime-400">DigitGAN · MNIST DCGAN</p><h1 className="text-3xl font-bold text-slate-100 mt-1">Create handwritten digits</h1><p className="text-slate-400 mt-2">Describe a batch. Your request sets the sample count; the pretrained model generates the image sheet.</p></div><div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm"><span className={`h-2 w-2 rounded-full ${online ? "bg-emerald-400" : online === false ? "bg-red-400" : "bg-amber-400 animate-pulse"}`}/><span className="text-slate-300">{online ? "Backend connected" : online === false ? "Backend offline" : "Checking backend"}</span></div></header>

    <section id="generator" className="max-w-3xl mx-auto w-full pt-2"><div className="text-center mb-7"><div className="inline-flex p-3 rounded-2xl bg-lime-500/10 border border-lime-500/20 mb-4"><WandSparkles className="text-lime-300"/></div><h2 className="text-2xl sm:text-3xl font-semibold text-slate-100">What should we generate?</h2><p className="text-slate-400 mt-2">Try “Generate 16 handwritten digits” or “Create 8 samples”.</p></div>
      <Card padding="lg" className="border-lime-500/20 shadow-xl shadow-black/10"><label htmlFor="prompt" className="sr-only">Generation request</label><textarea id="prompt" rows={3} value={prompt} onChange={event=>setPrompt(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();void submit();}}} placeholder="Generate 16 handwritten digits…" className="w-full resize-y bg-transparent text-slate-100 placeholder:text-slate-500 outline-none"/><div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4 mt-3"><div className="flex items-center gap-2 text-sm text-slate-400"><button onClick={()=>setSettingsOpen(open=>!open)} className="inline-flex items-center gap-2 hover:text-slate-200"><Settings2 size={16}/> {count} images <span className="text-slate-600">·</span> 1–64</button>{settingsOpen&&<input aria-label="Number of images" type="number" min={1} max={64} value={count} onChange={event=>changeCount(Number(event.target.value))} className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"/>}<button onClick={()=>changeCount(16)} className="text-xs underline decoration-slate-600 underline-offset-2 hover:text-white">Reset to 16</button></div><Button onClick={()=>void submit()} loading={busy} disabled={busy||online===false} leftIcon={busy?<LoaderCircle size={16} className="animate-spin"/>:<Sparkles size={16}/>}>{busy?"Generating…":"Generate"}</Button></div></Card>
      {error&&<p role="alert" className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error} {online===false&&<span>Start FastAPI at <code>127.0.0.1:8000</code> and try again.</span>}</p>}
      <div className="flex flex-wrap justify-center gap-2 mt-4">{["Generate 8 handwritten digits.","Create 16 random samples.","Generate 32 digit images."].map(example=><button key={example} onClick={()=>setPrompt(example)} className="rounded-full border border-slate-800 px-3 py-1.5 text-xs text-slate-400 hover:border-lime-500/40 hover:text-slate-200">{example}</button>)}</div>
    </section>

    <section className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start"><Card padding="lg" className="min-h-[360px]"><div className="flex flex-wrap items-center justify-between gap-3 mb-5"><div><h2 className="font-semibold text-slate-100">{shown?"Generated sample sheet":"Your results"}</h2><p className="text-sm text-slate-500 mt-1">{shown?`${shown.count} samples · ${new Date(shown.createdAt).toLocaleString()}`:"Generated PNGs from your pretrained MNIST DCGAN"}</p></div>{shown&&<div className="flex gap-2"><Button variant="outline" size="sm" onClick={()=>download(shown)} leftIcon={<ArrowDownToLine size={15}/>}>Download PNG</Button><Button variant="secondary" size="sm" onClick={()=>void submit(shown.prompt)} leftIcon={<RefreshCw size={15}/>}>Again</Button></div>}</div>{busy?<div className="min-h-64 grid place-items-center"><div className="text-center"><LoaderCircle className="mx-auto animate-spin text-lime-400" size={30}/><p className="text-slate-300 mt-3">Sampling from the generator…</p><p className="text-xs text-slate-500 mt-1">This may take a few seconds.</p></div></div>:shown?<img src={shown.image} alt={`${shown.count} generated handwritten digit samples`} className="w-full rounded-xl border border-white/10 bg-black object-contain max-h-[560px]"/>:<div className="min-h-64 flex flex-col items-center justify-center text-center"><Images className="text-slate-600 mb-3"/><p className="text-slate-300">No generations yet</p><p className="text-sm text-slate-500 mt-1">Your actual backend results will appear here.</p></div>}</Card>
      <Card padding="lg"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-100">Recent generations</h2><p className="text-xs text-slate-500 mt-1">Up to 5 saved results</p></div><Activity size={17} className="text-lime-400"/></div>{history.length===0?<p className="text-sm text-slate-500 mt-5">Your recent PNGs will be saved here.</p>:<div className="flex flex-col gap-3 mt-4">{history.map(item=><button key={item.id} onClick={()=>setResult(item)} className="flex items-center gap-3 rounded-xl border border-slate-800 p-2 text-left hover:border-lime-500/40"><img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover bg-black"/><span className="min-w-0"><span className="block text-sm text-slate-200">{item.count} samples</span><span className="block text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</span></span></button>)}</div>}<Link href="/history" className="inline-block mt-4 text-sm text-lime-400">Open history →</Link></Card></section>

    <p className="text-center text-xs text-slate-600">The pretrained DCGAN is unconditional. Text is used only to parse the requested image count.</p>
  </div>;
}
