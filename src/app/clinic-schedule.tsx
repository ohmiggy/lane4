"use client";

import { useEffect, useState } from "react";
import type { Clinic, GetClinicsResponse } from "@/modules/clinics/clinic.types";

const timeZone = "America/Los_Angeles";
const month = new Intl.DateTimeFormat("en-US", { timeZone, month: "long", year: "numeric" });
const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" });
const day = new Intl.DateTimeFormat("en-US", { timeZone, day: "2-digit" });
const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" });

function ClinicRow({ clinic }: { clinic: Clinic }) {
  const start = new Date(clinic.starts_at);
  const end = new Date(clinic.ends_at);

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 px-4 py-4 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)_11rem] md:items-center lg:grid-cols-[auto_minmax(0,1fr)_12rem_11rem] lg:gap-x-6">
      <time
        dateTime={clinic.starts_at}
        className="row-span-3 grid w-13 justify-items-center rounded-xl bg-teal-50 py-2 text-teal-900 md:row-span-2 lg:row-span-1 lg:w-15"
      >
        <span className="text-xs font-bold tracking-widest uppercase">{weekday.format(start)}</span>
        <span className="text-2xl leading-7 font-semibold tabular-nums">{day.format(start)}</span>
      </time>
      <div className="min-w-0 wrap-anywhere md:row-span-2 lg:row-span-1">
        <h3 className="text-lg leading-snug font-semibold tracking-tight">{clinic.name}</h3>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 fill-none stroke-current stroke-2">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          {clinic.location}
        </p>
      </div>
      <p className="flex items-center gap-2 text-sm font-medium text-slate-800 md:self-end lg:self-center">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-teal-700 stroke-2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6v6l4 2" />
        </svg>
        {time.formatRange(start, end)}
      </p>
      <p className="flex items-center gap-2 text-sm text-slate-700 md:self-start lg:self-center">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-teal-700 stroke-2">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2 21a7 7 0 0 1 14 0M15 4.5a3.5 3.5 0 0 1 0 7M17 14a6 6 0 0 1 5 6" />
        </svg>
        Up to {clinic.capacity} {clinic.capacity === 1 ? "swimmer" : "swimmers"}
      </p>
    </li>
  );
}

export function ClinicList({ clinics }: { clinics: GetClinicsResponse }) {
  if (clinics.length === 0) {
    return <p role="status">No clinics are scheduled right now.</p>;
  }

  const months = new Map<string, Clinic[]>();
  for (const clinic of clinics) {
    const label = month.format(new Date(clinic.starts_at));
    const entries = months.get(label);
    if (entries) entries.push(clinic);
    else months.set(label, [clinic]);
  }

  return (
    <div className="space-y-9">
      {Array.from(months, ([label, entries]) => (
        <section key={label}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-3 text-xl font-semibold tracking-tight sm:text-2xl">
              {label}
              <span className="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-medium tracking-normal text-slate-700">
                {entries.length} {entries.length === 1 ? "clinic" : "clinics"}
              </span>
            </h2>
            <p className="text-sm text-slate-600">Pacific time</p>
          </div>
          <ol role="list" className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs">
            {entries.map((clinic) => <ClinicRow key={clinic.id} clinic={clinic} />)}
          </ol>
        </section>
      ))}
    </div>
  );
}

type ScheduleState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; clinics: GetClinicsResponse };

export function ClinicSchedule() {
  const [state, setState] = useState<ScheduleState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const response = await fetch("/api/clinics", { signal });
        if (!response.ok) throw new Error(`Clinic request failed (${response.status})`);
        const clinics: GetClinicsResponse = await response.json();
        if (!signal.aborted) setState({ status: "ready", clinics });
      } catch (error) {
        if (signal.aborted) return;
        console.error("Could not load clinic schedule", error);
        setState({ status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  if (state.status === "loading") return <p role="status">Loading clinics…</p>;
  if (state.status === "error") {
    return (
      <div role="alert">
        <p>We couldn’t load the clinic schedule.</p>
        <button
          type="button"
          className="mt-3 cursor-pointer rounded-lg bg-teal-800 px-4 py-2 font-medium text-white hover:bg-teal-900"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  return <ClinicList clinics={state.clinics} />;
}
