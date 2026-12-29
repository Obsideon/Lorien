import { ArrowRight, AudioLines, Bot, BookOpen, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

export function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8f7ff] dark:bg-slate-950">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 lg:px-8"><Logo/><div className="flex gap-3"><Link to="/auth" className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 sm:inline dark:text-slate-200">Sign in</Link><Link to="/auth" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25">Get started</Link></div></header>
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1fr_1.08fr] lg:px-8 lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-bold text-violet-700 shadow-sm">✦ AI academic companion for UTG</div>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-[-0.04em] text-slate-950 sm:text-6xl lg:text-7xl dark:text-white">Learn smarter.<br/><span className="text-violet-600">Study better.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">Lorien helps University of The Gambia students understand lectures, prepare for exams, conduct research, and learn with AI — even without internet.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/auth" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 font-bold text-white shadow-xl shadow-violet-500/25 hover:-translate-y-0.5">Start learning free <ArrowRight size={18}/></Link><a href="#features" className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-white">Explore features</a></div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-500"><span className="flex gap-2"><CheckCircle2 size={17} className="text-emerald-500"/>Free for UTG students</span><span className="flex gap-2"><CheckCircle2 size={17} className="text-emerald-500"/>Private documents</span></div>
          </div>
          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-violet-300/30 blur-3xl"/>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-3 shadow-2xl shadow-violet-900/15 dark:border-slate-800 dark:bg-slate-900">
              <div className="rounded-[1.5rem] bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-5 dark:from-slate-950 dark:via-slate-900 dark:to-violet-950">
                <div className="flex items-center gap-2 border-b border-violet-100 pb-4"><span className="size-2.5 rounded-full bg-rose-400"/><span className="size-2.5 rounded-full bg-amber-400"/><span className="size-2.5 rounded-full bg-emerald-400"/><span className="ml-3 text-xs font-bold text-slate-400">Lorien Dashboard</span></div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="col-span-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 p-5 text-white"><p className="text-sm font-semibold opacity-80">Good morning,</p><p className="text-2xl font-extrabold">Alexander</p><div className="mt-5 h-2 rounded-full bg-white/25"><div className="h-2 w-[72%] rounded-full bg-white"/></div><p className="mt-2 text-xs font-semibold">72% weekly study goal</p></div>
                  {["AI Study Assistant","My Library","Audio Learning","Practice Quizzes"].map((x,i)=><div key={x} className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className={`mb-3 grid size-9 place-items-center rounded-xl ${i%2?"bg-fuchsia-100 text-fuchsia-600":"bg-violet-100 text-violet-600"}`}>{i===0?<Bot size={18}/>:i===1?<BookOpen size={18}/>:i===2?<AudioLines size={18}/>:<GraduationCap size={18}/>}</div><p className="text-sm font-bold text-slate-800 dark:text-white">{x}</p></div>)}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="features" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="text-center"><p className="text-sm font-black uppercase tracking-[0.2em] text-violet-600">Everything in one place</p><h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950 dark:text-white">A complete academic companion</h2></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[{icon:Bot,title:"AI Study Assistant",text:"Ask questions, explain difficult concepts, create study guides, and chat with your uploaded materials."},{icon:AudioLines,title:"Audio Learning",text:"Turn lecture materials into natural audio lessons and listen wherever you are."},{icon:ShieldCheck,title:"Private & Offline",text:"Keep your academic materials private and access saved work even when internet is unavailable."}].map(({icon:Icon,title,text})=> <div key={title} className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="grid size-12 place-items-center rounded-2xl bg-violet-100 text-violet-600"><Icon/></div><h3 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white">{title}</h3><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{text}</p></div>)}
          </div>
        </section>
      </main>
    </div>
  );
}
