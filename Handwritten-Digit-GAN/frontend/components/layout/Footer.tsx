import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Technology", href: "/technology" },
  { label: "Workspace", href: "/dashboard" },
  { label: "Log in", href: "/auth/login" },
  { label: "Register", href: "/auth/register" },
  { label: "Settings", href: "/settings" },
];

export default function Footer() {
  return <footer className="border-t border-white/5 bg-slate-950/80 mt-auto"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-10"><div className="flex flex-col sm:flex-row items-start justify-between gap-8"><div className="max-w-sm"><div className="flex items-center gap-2.5"><div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-lime-600 to-green-600"><Sparkles size={16} className="text-white"/></div><span className="font-bold text-sm text-white">DigitGAN</span></div><p className="text-sm text-slate-500 leading-relaxed mt-4">A final year project demo for generating handwritten MNIST samples with a pretrained DCGAN.</p><a href="https://arxiv.org/abs/1511.06434" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-lime-400 mt-4"><BookOpen size={14}/> DCGAN paper</a></div><nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 gap-y-3">{links.map(link=><Link key={link.href} href={link.href} className="text-sm text-slate-400 hover:text-lime-400 transition-colors">{link.label}</Link>)}</nav></div><div className="mt-8 pt-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3"><p className="text-xs text-slate-600">© 2026 DigitGAN · Final Year Project Demo</p><p className="text-xs text-lime-500">FastAPI · PyTorch · MNIST DCGAN</p></div></div></footer>;
}
