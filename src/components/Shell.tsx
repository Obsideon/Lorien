import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  AudioLines, Bell, BookOpen, Bot, ChevronLeft, FolderHeart, GraduationCap,
  LayoutDashboard, Library, Menu, MessageSquareText, Moon, Search, Settings,
  ShieldCheck, Sparkles, UserRound, WifiOff, X,
} from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { to:"/dashboard", label:"Dashboard", icon:LayoutDashboard },
  { to:"/assistant", label:"AI Study Assistant", icon:Bot },
  { to:"/library", label:"My Library", icon:Library },
  { to:"/summaries", label:"Lecture Summaries", icon:MessageSquareText },
  { to:"/audio", label:"Audio Learning", icon:AudioLines },
  { to:"/reader", label:"Interactive Reader", icon:BookOpen },
  { to:"/past-questions", label:"UTG Past Questions", icon:GraduationCap },
  { to:"/quizzes", label:"Practice Quizzes", icon:Sparkles },
  { to:"/research", label:"Research Assistant", icon:FolderHeart },
  { to:"/offline", label:"Offline Learning", icon:WifiOff },
];

export function Shell({ children }: { children: ReactNode }) {
  const [open,setOpen]=useState(false);
  return (
    <div className="min-h-screen bg-[#f7f6fb] dark:bg-slate-950">
      {open && <button aria-label="Close menu" onClick={()=>setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200/70 bg-white/95 px-4 py-5 backdrop-blur-xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950/95 lg:translate-x-0 ${open?"translate-x-0":"-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><Logo /><button onClick={()=>setOpen(false)} className="rounded-lg p-2 text-slate-500 lg:hidden"><X size={20}/></button></div>
        <nav className="mt-8 flex-1 space-y-1">
          {links.map(({to,label,icon:Icon})=>(
            <NavLink key={to} to={to} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive?"bg-violet-600 text-white shadow-lg shadow-violet-500/20":"text-slate-600 hover:bg-violet-50 hover:text-violet-700 dark:text-slate-300 dark:hover:bg-slate-900"}`}>
              <Icon size={19}/><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-slate-200 pt-4 dark:border-slate-800">
          <NavLink to="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 dark:text-slate-300"><Settings size={19}/>Settings</NavLink>
          <NavLink to="/profile" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 dark:text-slate-300"><UserRound size={19}/>My Profile</NavLink>
          <NavLink to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 dark:text-slate-300"><ShieldCheck size={19}/>Administration</NavLink>
          <button onClick={()=>document.documentElement.classList.toggle("dark")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 dark:text-slate-300"><Moon size={19}/>Toggle theme</button>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-violet-50 p-3 dark:bg-slate-900">
          <div className="grid size-9 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white">AC</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-900 dark:text-white">Alexander Correa</p><p className="text-xs text-slate-500">UTG Student</p></div><ChevronLeft size={17} className="text-slate-400"/>
        </div>
      </aside>
      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b border-slate-200/70 bg-white/85 px-5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85 lg:px-8">
          <button onClick={()=>setOpen(true)} className="rounded-xl p-2.5 text-slate-600 lg:hidden"><Menu size={22}/></button>
          <div className="relative hidden max-w-lg flex-1 md:block"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/><input aria-label="Search" placeholder="Search documents, topics, and questions..." className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-800 dark:bg-slate-900 dark:text-white"/></div>
          <div className="ml-auto flex items-center gap-2"><span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 sm:inline">Online</span><button aria-label="Notifications" className="relative rounded-xl p-2.5 text-slate-600"><Bell size={21}/><span className="absolute right-2 top-2 size-2 rounded-full bg-fuchsia-500"/></button><div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-sm font-bold text-white">AC</div></div>
        </header>
        <main className="mx-auto max-w-[1500px] p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
