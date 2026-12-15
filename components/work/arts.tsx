"use client";

/** Animated SVG artwork panels for the pinned work scenes. */

export function ProcurementArt() {
  return (
    <svg viewBox="0 0 400 140" className="h-full w-full">
      <rect width="400" height="140" fill="#12121a" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${60 + i * 100} 30)`} className="anim-float" style={{ animationDelay: `${i * 0.5}s` }}>
          <rect width="70" height="88" rx="6" fill="#1c1c26" stroke="rgba(255,255,255,0.12)" />
          <rect x="10" y="12" width="50" height="5" rx="2.5" fill={i === 2 ? "#FFD84D" : "rgba(255,255,255,0.25)"} />
          <rect x="10" y="24" width="38" height="4" rx="2" fill="rgba(255,255,255,0.15)" />
          <rect x="10" y="34" width="46" height="4" rx="2" fill="rgba(255,255,255,0.15)" />
          <rect x="10" y="44" width="30" height="4" rx="2" fill="rgba(255,255,255,0.15)" />
          {i === 2 && (
            <g>
              <circle cx="52" cy="66" r="13" fill="#FFD84D" />
              <path d="M46 66 l4.5 4.5 L60 60" stroke="#0b0b0f" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      ))}
      <text x="200" y="132" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="monospace" letterSpacing="3">PR ↦ RS ↦ APPROVAL</text>
    </svg>
  );
}

export function DtrArt() {
  return <DtrAppMock />;
}

/**
 * Faithful mock of the real FRS DTR v2 desktop app (CustomTkinter).
 * Palette lifted from ui/theme.py:
 *   BG #0b0f14 · SURFACE #141a21 · SURFACE_2 #1a222c · BORDER #26303c
 *   TEXT #e8edf2 · MUTED #8b98a5 · ACCENT #3b82f6 · SUCCESS #22c55e
 */
export function DtrAppMock() {
  const nav = [
    { label: "Dashboard", active: true },
    { label: "Interns" },
    { label: "Attendance" },
    { label: "Settings" },
  ];
  const rows = [
    { name: "J. Santos", dept: "PSTD", in: "08:02 AM", out: "05:01 PM", ok: true },
    { name: "M. Reyes", dept: "PSTO", in: "08:11 AM", out: "05:03 PM", ok: true },
    { name: "A. Cruz", dept: "PSTD", in: "—", out: "—", ok: false },
  ];
  return (
    <div className="flex h-full w-full select-none overflow-hidden bg-[#0b0f14] font-sans text-[#e8edf2]">
      {/* sidebar */}
      <div className="flex w-[148px] shrink-0 flex-col border-r border-[#26303c] bg-[#0b0f14] px-3 py-4">
        <p className="text-[13px] font-extrabold tracking-tight">FRS DTR</p>
        <p className="mt-0.5 text-[7.5px] leading-snug text-[#8b98a5]">Face Recognition<br />Attendance System</p>
        <div className="mt-5 space-y-1">
          {nav.map((n) => (
            <div
              key={n.label}
              className={`rounded-lg px-2.5 py-2 text-[9px] font-bold ${n.active ? "bg-[#1a222c] text-white" : "text-[#8b98a5]"}`}
            >
              {n.active && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />}
              {n.label}
            </div>
          ))}
        </div>
        <p className="mt-auto text-[7.5px] text-[#8b98a5]">v2.0 · OpenCV SFace</p>
      </div>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* header */}
        <div className="flex items-center justify-between border-b border-[#26303c] px-4 py-2.5">
          <p className="text-[13px] font-extrabold">Dashboard</p>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#141a21] px-2.5 py-1 text-[8px] font-bold text-[#8b98a5]">Refresh</span>
            <span className="font-mono text-[10px] font-bold text-[#e8edf2]">03:45:12 PM</span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 gap-3 p-3">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {/* stat cards */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { t: "Present today", v: "8", dot: "#22c55e" },
                { t: "On leave", v: "2", dot: "#f59e0b" },
                { t: "Total interns", v: "10", dot: "#3b82f6" },
              ].map((s) => (
                <div key={s.t} className="rounded-xl border border-[#26303c] bg-[#141a21] p-2.5">
                  <p className="flex items-center gap-1.5 text-[7px] font-bold uppercase tracking-wider text-[#8b98a5]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.dot }} /> {s.t}
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold leading-none">{s.v}</p>
                </div>
              ))}
            </div>
            {/* attendance table */}
            <div className="min-h-0 flex-1 rounded-xl border border-[#26303c] bg-[#141a21] p-2.5">
              <p className="mb-1.5 text-[7px] font-bold uppercase tracking-wider text-[#8b98a5]">Today&apos;s log</p>
              <div className="space-y-1">
                {rows.map((r) => (
                  <div key={r.name} className="flex items-center gap-2 rounded-lg bg-[#1a222c] px-2.5 py-1.5 text-[8.5px]">
                    <span className="w-16 font-bold">{r.name}</span>
                    <span className="w-10 text-[#8b98a5]">{r.dept}</span>
                    <span className="flex-1 font-mono text-[#e8edf2]">{r.in}</span>
                    <span className="flex-1 font-mono text-[#8b98a5]">{r.out}</span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[7px] font-bold ${r.ok ? "bg-[#22c55e]/15 text-[#86efac]" : "bg-[#ef4444]/15 text-[#fca5a5]"}`}>
                      {r.ok ? "Complete" : "Absent"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* face scanner card */}
          <div className="hidden w-[168px] shrink-0 flex-col rounded-xl border border-[#26303c] bg-[#141a21] p-2.5 md:flex">
            <p className="mb-1.5 text-[7px] font-bold uppercase tracking-wider text-[#8b98a5]">Face scanner</p>
            <div className="relative flex-1 overflow-hidden rounded-lg bg-black">
              {/* camera frame */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#10151b] via-[#0b0f14] to-black" />
              {/* face bounding box — YuNet style */}
              <div className="absolute left-1/2 top-1/2 h-[74px] w-[58px] -translate-x-1/2 -translate-y-1/2">
                <div className="absolute inset-0 rounded-md border-2 border-[#3b82f6]" />
                {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map((pos) => (
                  <span key={pos} className={`absolute ${pos} h-2 w-2 rounded-sm bg-[#3b82f6]`} />
                ))}
                {/* eyes + mouth landmarks */}
                <span className="absolute left-[16px] top-[26px] h-1 w-1 rounded-full bg-[#22c55e]" />
                <span className="absolute right-[16px] top-[26px] h-1 w-1 rounded-full bg-[#22c55e]" />
                <span className="absolute bottom-[18px] left-1/2 h-1 w-3 -translate-x-1/2 rounded-full bg-[#22c55e]" />
              </div>
              <p className="absolute bottom-1.5 left-1.5 font-mono text-[7px] text-[#22c55e]">REC ●</p>
            </div>
            <div className="mt-2 rounded-lg bg-[#1a222c] p-2">
              <p className="text-[7px] font-bold uppercase tracking-wider text-[#8b98a5]">Recognized</p>
              <p className="text-[10px] font-extrabold text-[#22c55e]">J. Santos · 96%</p>
              <p className="font-mono text-[7px] text-[#8b98a5]">Time-in logged 08:02 AM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Control-panel mock of MC - Supervisor — the Rust/egui desktop server
 * manager. Dark console palette with the violet accent from the scrap.
 */
export function McSupervisorMock() {
  const nav = [
    { label: "Dashboard", active: true },
    { label: "Servers" },
    { label: "Tunnels" },
    { label: "Settings" },
  ];
  const log = [
    { t: "Java 21 runtime detected & validated", ok: true },
    { t: "Starting survival-01 …", ok: true },
    { t: "Playit.gg tunnel connected", ok: true },
    { t: "Listening on 0.0.0.0:25565", ok: true },
  ];
  return (
    <div className="flex h-full w-full select-none overflow-hidden bg-[#12140f] font-sans text-[#ecf1e8]">
      {/* sidebar */}
      <div className="flex w-[148px] shrink-0 flex-col border-r border-[#2e3326] bg-[#12140f] px-3 py-4">
        <p className="text-[13px] font-extrabold tracking-tight">MC - Supervisor</p>
        <p className="mt-0.5 text-[7.5px] leading-snug text-[#939c8f]">Local server<br />control center</p>
        <div className="mt-5 space-y-1">
          {nav.map((n) => (
            <div
              key={n.label}
              className={`rounded-lg px-2.5 py-2 text-[9px] font-bold ${n.active ? "bg-[#21251b] text-white" : "text-[#939c8f]"}`}
            >
              {n.active && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#8b5cf6]" />}
              {n.label}
            </div>
          ))}
        </div>
        <p className="mt-auto text-[7.5px] text-[#939c8f]">Rust · egui · local-first</p>
      </div>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* header */}
        <div className="flex items-center justify-between border-b border-[#2e3326] px-4 py-2.5">
          <p className="text-[13px] font-extrabold">Dashboard</p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#22c55e]/15 px-2.5 py-1 text-[8px] font-bold text-[#86efac]">● Server online</span>
            <span className="rounded-lg bg-[#1a1d16] px-2.5 py-1 text-[8px] font-bold text-[#939c8f]">Restart</span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 gap-3 p-3">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {/* stat cards */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { t: "Players", v: "3/20", dot: "#22c55e" },
                { t: "RAM", v: "2.4 GB", dot: "#8b5cf6" },
                { t: "Uptime", v: "6h 12m", dot: "#f59e0b" },
              ].map((s) => (
                <div key={s.t} className="rounded-xl border border-[#2e3326] bg-[#1a1d16] p-2.5">
                  <p className="flex items-center gap-1.5 text-[7px] font-bold uppercase tracking-wider text-[#939c8f]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.dot }} /> {s.t}
                  </p>
                  <p className="mt-1 text-[20px] font-extrabold leading-none">{s.v}</p>
                </div>
              ))}
            </div>
            {/* console log */}
            <div className="min-h-0 flex-1 rounded-xl border border-[#2e3326] bg-[#1a1d16] p-2.5">
              <p className="mb-1.5 text-[7px] font-bold uppercase tracking-wider text-[#939c8f]">Server console</p>
              <div className="space-y-1">
                {log.map((l) => (
                  <div key={l.t} className="flex items-center gap-2 rounded-lg bg-[#21251b] px-2.5 py-1.5 text-[8.5px]">
                    <span className={`rounded-md px-1.5 py-0.5 text-[7px] font-bold ${l.ok ? "bg-[#22c55e]/15 text-[#86efac]" : "bg-[#ef4444]/15 text-[#fca5a5]"}`}>
                      {l.ok ? "OK" : "!!"}
                    </span>
                    <span className="flex-1 font-mono text-[#ecf1e8]">{l.t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* runtime + tunnel card */}
          <div className="hidden w-[168px] shrink-0 flex-col gap-2 md:flex">
            <div className="rounded-xl border border-[#2e3326] bg-[#1a1d16] p-2.5">
              <p className="text-[7px] font-bold uppercase tracking-wider text-[#939c8f]">Java runtime</p>
              <p className="mt-1 text-[10px] font-extrabold text-[#22c55e]">Java 21 · auto-detected</p>
              <p className="font-mono text-[7px] text-[#939c8f]">path verified · validation passed</p>
            </div>
            <div className="rounded-xl border border-[#2e3326] bg-[#1a1d16] p-2.5">
              <p className="text-[7px] font-bold uppercase tracking-wider text-[#939c8f]">Playit.gg tunnel</p>
              <p className="mt-1 text-[10px] font-extrabold text-[#8b5cf6]">Connected ●</p>
              <p className="font-mono text-[7px] text-[#939c8f]">survival-01.playit.gg:25565</p>
            </div>
            <div className="rounded-xl border border-[#2e3326] bg-[#1a1d16] p-2.5">
              <p className="text-[7px] font-bold uppercase tracking-wider text-[#939c8f]">Distribution</p>
              <p className="mt-1 text-[10px] font-extrabold">Inno Setup · ~9 MB</p>
              <p className="font-mono text-[7px] text-[#939c8f]">one-click Windows install</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BlindspotArt() {
  return (
    <svg viewBox="0 0 400 140" className="h-full w-full">
      <rect width="400" height="140" fill="#12121a" />
      <g transform="translate(150 70)">
        {[26, 44, 62].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" strokeDasharray={i === 2 ? "4 6" : undefined} />
        ))}
        <g className="anim-radar">
          <path d="M0 0 L62 0 A62 62 0 0 0 44 -44 Z" fill="rgba(255,216,77,0.14)" />
          <line x1="0" y1="0" x2="62" y2="0" stroke="#FFD84D" strokeWidth="2" />
        </g>
        <circle cx="26" cy="-14" r="4" fill="#E93A7D" className="anim-pulse" />
        <circle cx="-18" cy="20" r="4" fill="#E93A7D" className="anim-pulse" style={{ animationDelay: "0.7s" }} />
      </g>
      <g transform="translate(268 46)">
        <rect width="104" height="30" rx="15" fill="rgba(255,216,77,0.12)" stroke="rgba(255,216,77,0.4)" />
        <text x="52" y="13" textAnchor="middle" fill="#FFD84D" fontSize="9" fontWeight="bold" fontFamily="monospace">CHAIR · 94%</text>
        <text x="52" y="24" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7" fontFamily="monospace">“object ahead, left”</text>
      </g>
      <g transform="translate(268 92)">
        <rect width="104" height="30" rx="15" fill="rgba(233,58,125,0.1)" stroke="rgba(233,58,125,0.4)" />
        <text x="52" y="13" textAnchor="middle" fill="#E93A7D" fontSize="9" fontWeight="bold" fontFamily="monospace">PERSON · 98%</text>
        <text x="52" y="24" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7" fontFamily="monospace">TTS · voice cue</text>
      </g>
    </svg>
  );
}
