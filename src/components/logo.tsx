import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path d="M5 27h22" strokeLinecap="round" />
          <path d="M7 27V13l9-6 9 6v14" strokeLinejoin="round" />
          <path d="M12.5 27v-7h7v7" strokeLinejoin="round" />
          <path d="M11 17.5h10" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-tight">
        <span
          className={`block text-[10px] font-bold uppercase tracking-[0.18em] ${
            light ? "text-brand-300" : "text-brand-600"
          }`}
        >
          FPTI · UPI
        </span>
        <span
          className={`block text-[15px] font-extrabold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          Ikatan Alumni Tekbang
        </span>
        <span
          className={`block text-[10px] font-medium tracking-wide ${
            light ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Pendidikan Teknik Bangunan
        </span>
      </span>
    </Link>
  );
}