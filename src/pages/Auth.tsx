import { useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";
import { api } from "../lib/api";

export function Auth() {
  const [mode,setMode]=useState<"login"|"register">("login");
  const [show,setShow]=useState(false);
  const navigate=useNavigate();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    try{
      const r=mode==="login"?await api.login({email:String(form.get("email")),password:String(form.get("password"))}):await api.register({email:String(form.get("email")),password:String(form.get("password")),full_name:String(form.get("name"))});
      const auth=r as {access_token:string;user:{full_name:string}};
      localStorage.setItem("lorien_token",auth.access_token);localStorage.setItem("lorien_user",JSON.stringify(auth.user));navigate("/dashboard");
    }catch(err){alert(err instanceof Error?err.message:"Authentication failed")}
  }
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_0.9fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between"><Logo/><Link to="/" className="flex items-center gap-2 text-sm font-bold text-slate-500"><ArrowLeft size={17}/>Back</Link></div>
        <div className="mx-auto my-auto w-full max-w-md py-12">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-violet-600">{mode==="login"?"Welcome back":"Join Lorien"}</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 dark:text-white">{mode==="login"?"Continue your learning.":"Start learning smarter."}</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{mode==="login"?"Sign in to access your academic workspace.":"Create your free student account."}</p>
          <div className="mt-8 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">{["login","register"].map(m=> <button key={m} onClick={()=>setMode(m as "login"|"register")} className={`rounded-lg py-2.5 text-sm font-bold ${mode===m?"bg-white text-violet-700 shadow-sm dark:bg-slate-800":"text-slate-500"}`}>{m==="login"?"Sign in":"Create account"}</button>)}</div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode==="register"&&<label className="block text-sm font-bold text-slate-700 dark:text-slate-200">Full name<input required name="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-800 dark:bg-slate-900"/></label>}
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">University email<input required type="email" name="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-800 dark:bg-slate-900"/></label>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">Password<div className="relative"><input required minLength={8} type={show?"text":"password"} name="password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 pr-12 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-800 dark:bg-slate-900"/><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-slate-400">{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></label>
            <button className="h-12 w-full rounded-xl bg-violet-600 font-bold text-white shadow-lg shadow-violet-500/20 hover:bg-violet-700">{mode==="login"?"Sign in":"Create account"}</button>
          </form>
        </div>
      </div>
      <div className="hidden items-center justify-center bg-gradient-to-br from-violet-700 via-violet-600 to-fuchsia-500 p-16 lg:flex"><div className="max-w-lg text-white"><p className="text-sm font-bold uppercase tracking-[0.2em] opacity-70">Your academic workspace</p><h2 className="mt-4 text-5xl font-black leading-tight">One place for every part of university learning.</h2><p className="mt-6 text-lg leading-8 text-violet-100">AI assistance, private documents, summaries, audio learning, past questions, quizzes, and research — designed around UTG students.</p></div></div>
    </div>
  );
}
