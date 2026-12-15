import Image from "next/image";
import { ClinicSchedule } from "./clinic-schedule";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-950">
      <header className="relative isolate overflow-hidden bg-[#003445] text-white">
        <Image
          src="/clinic-pool.webp"
          alt=""
          fill
          sizes="100vw"
          preload
          className="-z-20 object-cover object-right"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#002c3d]/90 via-[#003449]/30 to-transparent" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-9 sm:gap-10 sm:px-10 sm:py-12">
          <div className="flex items-center gap-2 text-xl font-black tracking-tight italic">
            <svg aria-hidden="true" viewBox="0 0 36 24" className="w-9 fill-none stroke-amber-300 stroke-3">
              <path d="M1 7q4 4 9 0t9 0 9 0 7 0M1 15q4 4 9 0t9 0 9 0 7 0" />
            </svg>
            LANE 4
          </div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">Swim clinics</h1>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-10 sm:py-9">
        <ClinicSchedule />
      </div>
    </main>
  );
}
