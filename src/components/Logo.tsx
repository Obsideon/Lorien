import { Sparkles } from "lucide-react";

export function Logo({ light=false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25">
        <Sparkles size={19} strokeWidth={2.4} />
      </span>
      <div>
        <div className={`text-xl font-extrabold tracking-tight ${light?"text-white":"text-slate-950 dark:text-white"}`}>Lorien</div>
        <div className="-mt-1 text-[8px] font-bold uppercase tracking-[0.17em] text-violet-500">Learn · Study · Achieve</div>
      </div>
    </div>
  );
}
