"use client";

/**
 * Hand-built product mockups for the IbajayEats showcase.
 * Pure presentational — every screen echoes the real apps
 * (same stores, dishes, and flows as the actual product).
 */

export function PhoneFrame({
  children,
  fill = false,
}: {
  children: React.ReactNode;
  /** grow to fill the parent height instead of the fixed 540px screen */
  fill?: boolean;
}) {
  // fill mode needs a definite root height, or the h-full/flex-1 chain below
  // resolves against `auto` and all-absolute mocks collapse to their padding
  return (
    <div className={`relative mx-auto w-[270px] max-w-full select-none ${fill ? "h-full" : ""}`}>
      {/* side buttons */}
      <div className="absolute -right-[3px] top-24 h-14 w-[3px] rounded-r bg-white/20" />
      <div className="absolute -left-[3px] top-20 h-8 w-[3px] rounded-l bg-white/20" />
      <div className="absolute -left-[3px] top-32 h-12 w-[3px] rounded-l bg-white/20" />
      {/* frame */}
      <div
        className={`rounded-[2.6rem] border border-white/15 bg-[#0d0d12] p-[10px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] ${
          fill ? "flex h-full flex-col" : ""
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-[2rem] bg-[#101017] ${
            fill ? "min-h-0 flex-1" : "h-[540px]"
          }`}
        >
          {/* punch-hole camera */}
          <div className="absolute left-1/2 top-2.5 z-20 h-[18px] w-[18px] -translate-x-1/2 rounded-full bg-black ring-2 ring-white/10" />
          {/* status bar */}
          <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-6 pt-2 text-[9px] font-semibold text-white/85">
            <span>8:12</span>
            <span className="flex items-center gap-1">
              <svg width="12" height="9" viewBox="0 0 12 9" fill="currentColor"><rect x="0" y="6" width="2" height="3" rx="0.5" /><rect x="3.3" y="4" width="2" height="5" rx="0.5" /><rect x="6.6" y="2" width="2" height="7" rx="0.5" /><rect x="9.9" y="0" width="2" height="9" rx="0.5" opacity="0.4" /></svg>
              <svg width="16" height="8" viewBox="0 0 16 8" fill="none"><rect x="0.5" y="0.5" width="13" height="7" rx="2" stroke="currentColor" opacity="0.5" /><rect x="2" y="2" width="9" height="4" rx="1" fill="#4ade80" /><rect x="14.5" y="2.5" width="1.5" height="3" rx="0.75" fill="currentColor" opacity="0.5" /></svg>
            </span>
          </div>
          {children}
          {/* home indicator */}
          <div className="absolute bottom-1.5 left-1/2 z-20 h-1 w-24 -translate-x-1/2 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

export function BrowserFrame({
  url,
  children,
  tall = false,
  fill = false,
}: {
  url: string;
  children: React.ReactNode;
  tall?: boolean;
  /** grow to fill the parent height instead of a fixed content height */
  fill?: boolean;
}) {
  return (
    <div
      className={`w-full select-none overflow-hidden rounded-xl border border-white/15 bg-[#0d0d12] shadow-[0_30px_80px_rgba(0,0,0,0.6)] ${
        fill ? "flex h-full flex-col" : ""
      }`}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#17171f] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-md bg-black/40 px-3 py-1 font-mono text-[10px] text-white/55">
          {url}
        </span>
      </div>
      <div className={fill ? "min-h-0 flex-1" : tall ? "h-[430px]" : "h-[400px]"}>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------- screens --------------------------------- */

const chip = "rounded-full px-2.5 py-1 text-[9px] font-semibold";

export function CustomerHomeMock() {
  return (
    <div className="flex h-full flex-col pt-8">
      {/* header */}
      <div className="flex items-center justify-between px-4 pb-2">
        <div>
          <p className="text-[8px] font-medium uppercase tracking-wider text-white/60">Deliver to</p>
          <p className="flex items-center gap-1 text-[11px] font-bold text-white">
            <svg width="9" height="11" viewBox="0 0 10 13" fill="#F97316"><path d="M5 0a5 5 0 0 0-5 5c0 3.5 5 8 5 8s5-4.5 5-8a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" /></svg>
            Poblacion, Ibajay
          </p>
        </div>
        <div className="relative rounded-full bg-white/10 p-2">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="9" cy="21" r="1.5" /><circle cx="19" cy="21" r="1.5" /><path d="M2 3h3l2.6 12.5a2 2 0 0 0 2 1.5h8.9a2 2 0 0 0 2-1.6L22 8H6" /></svg>
          <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F97316] text-[7px] font-bold text-ink">2</span>
        </div>
      </div>
      {/* search */}
      <div className="mx-4 mt-1 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <span className="text-[10px] text-white/60">Search food or store name...</span>
      </div>
      {/* chips */}
      <div className="mt-3 flex gap-1.5 overflow-hidden px-4">
        <span className={`${chip} bg-[#F97316] text-white`}>All</span>
        {["Meals", "Fast Food", "Snacks", "Drinks"].map((c) => (
          <span key={c} className={`${chip} bg-white/10 text-white/60`}>{c}</span>
        ))}
      </div>
      {/* featured */}
      <p className="px-4 pb-1.5 pt-3 text-[11px] font-bold text-white">Featured Foods</p>
      <div className="grid grid-cols-2 gap-2 px-4">
        {[
          { name: "Chicken Adobo", store: "Aling Nena's", price: "₱95", from: "#f97316", to: "#c2410c", emoji: "🍗" },
          { name: "Halo-halo", store: "Ibajay Sari-sari", price: "₱75", from: "#a78bfa", to: "#7c3aed", emoji: "🍧" },
        ].map((f) => (
          <div key={f.name} className="overflow-hidden rounded-xl bg-white/[0.07]">
            <div className="flex h-14 items-center justify-center text-xl" style={{ background: `linear-gradient(135deg, ${f.from}, ${f.to})` }}>
              <span className="anim-float">{f.emoji}</span>
            </div>
            <div className="p-2">
              <p className="text-[9.5px] font-bold leading-tight text-white">{f.name}</p>
              <p className="text-[8px] text-white/60">{f.store}</p>
              <p className="mt-0.5 text-[10px] font-extrabold text-[#F97316]">{f.price}</p>
            </div>
          </div>
        ))}
      </div>
      {/* nearby stores */}
      <div className="flex items-center justify-between px-4 pb-1 pt-3">
        <p className="text-[11px] font-bold text-white">Nearby Stores</p>
        <span className="text-[8.5px] font-semibold text-[#F97316]">See all</span>
      </div>
      <div className="space-y-1.5 px-4">
        {[
          { name: "Aling Nena's Carinderia", rating: "4.8", dist: "1.2 km", tag: "Carinderia" },
          { name: "Ibajay Burger Bites", rating: "4.7", dist: "2.1 km", tag: "Fast Food" },
        ].map((s) => (
          <div key={s.name} className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] p-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#F97316] to-[#c2410c] text-[13px]">🏠</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[9.5px] font-bold text-white">{s.name}</p>
              <p className="text-[8px] text-white/60">
                <span className="text-[#FBBF24]">★ {s.rating}</span> · {s.tag} · {s.dist}
              </p>
            </div>
            <span className="rounded-md border border-[#F97316]/50 px-1.5 py-0.5 text-[8px] font-bold text-[#F97316]">Open</span>
          </div>
        ))}
      </div>
      {/* bottom nav */}
      <div className="mt-auto flex items-center justify-around border-t border-white/10 bg-[#0d0d13] px-2 pb-4 pt-2">
        {["Home", "Browse", "Orders", "Favorites", "Profile"].map((n, i) => (
          <div key={n} className="flex flex-col items-center gap-0.5">
            <span className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-[#F97316]" : "bg-white/20"}`} />
            <span className={`text-[7px] font-semibold ${i === 0 ? "text-[#F97316]" : "text-white/60"}`}>{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VendorInboxMock() {
  return (
    <div className="flex h-full flex-col pt-8">
      {/* store header */}
      <div className="flex items-center gap-2.5 border-b border-white/10 px-4 pb-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F97316] to-[#c2410c] text-[11px] font-black text-white">AN</div>
        <div className="flex-1">
          <p className="text-[11px] font-bold text-white">Aling Nena&apos;s Carinderia</p>
          <p className="flex items-center gap-1 text-[8.5px] text-white/60">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80] anim-pulse" /> Open · Accepting orders
          </p>
        </div>
        <div className="flex h-4.5 w-8 items-center rounded-full bg-[#F97316] px-0.5">
          <span className="ml-auto h-3.5 w-3.5 rounded-full bg-white" />
        </div>
      </div>
      <p className="px-4 pb-1.5 pt-3 text-[9px] font-bold uppercase tracking-widest text-white/60">Incoming</p>
      {/* new order */}
      <div className="mx-4 rounded-xl border border-[#F97316]/40 bg-[#F97316]/[0.08] p-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[10px] font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F97316] anim-pulse" /> New order #142
          </p>
          <span className="text-[8px] text-white/60">just now</span>
        </div>
        <div className="mt-2 space-y-1 text-[9px] text-white/70">
          <p className="flex justify-between"><span>2× Chicken Adobo</span><span>₱190</span></p>
          <p className="flex justify-between"><span>1× Halo-halo</span><span>₱75</span></p>
        </div>
        <p className="mt-2 flex justify-between border-t border-white/10 pt-2 text-[10px] font-extrabold text-white">
          <span>Total</span><span className="text-[#F97316]">₱265</span>
        </p>
        <div className="mt-2.5 flex gap-2">
          <span className="flex-1 rounded-lg border border-white/15 py-1.5 text-center text-[9px] font-bold text-white/70">Decline</span>
          <span className="flex-1 rounded-lg bg-[#F97316] py-1.5 text-center text-[9px] font-bold text-white anim-pulse-soft">Accept order</span>
        </div>
      </div>
      {/* preparing */}
      <p className="px-4 pb-1.5 pt-4 text-[9px] font-bold uppercase tracking-widest text-white/60">Preparing</p>
      <div className="mx-4 rounded-xl bg-white/[0.06] p-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold text-white">Order #138 · Marco R.</p>
          <span className="rounded-md bg-[#FBBF24]/15 px-1.5 py-0.5 text-[8px] font-bold text-[#FBBF24]">Preparing</span>
        </div>
        <div className="mt-3 flex items-center">
          {["Accepted", "Preparing", "Ready", "Picked up"].map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <span className={`h-2.5 w-2.5 rounded-full ${i < 2 ? "bg-[#4ade80]" : i === 2 ? "bg-[#F97316] anim-pulse" : "bg-white/15"}`} />
                <span className={`text-[6.5px] font-semibold ${i <= 2 ? "text-white/70" : "text-white/30"}`}>{s}</span>
              </div>
              {i < 3 && <span className={`mx-0.5 mb-3 h-[2px] flex-1 rounded ${i < 1 ? "bg-[#4ade80]" : "bg-white/15"}`} />}
            </div>
          ))}
        </div>
      </div>
      {/* today summary */}
      <div className="mx-4 mt-auto mb-5 rounded-xl bg-gradient-to-r from-[#F97316]/20 to-[#c2410c]/10 p-3">
        <p className="text-[8.5px] uppercase tracking-wider text-white/60">Today so far</p>
        <p className="mt-0.5 text-[15px] font-black text-white">₱3,420 <span className="text-[8.5px] font-semibold text-[#4ade80]">▲ 18%</span></p>
        <p className="text-[8px] text-white/60">23 orders · avg prep 11 min</p>
      </div>
    </div>
  );
}

export function TrackingMapMock() {
  return (
    <div className="relative h-full overflow-hidden bg-[#141822] pt-8">
      {/* map streets */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 270 540" preserveAspectRatio="xMidYMid slice">
        <rect width="270" height="540" fill="#141822" />
        {/* blocks */}
        <rect x="18" y="60" width="70" height="90" rx="6" fill="#1a1f2c" />
        <rect x="180" y="40" width="72" height="80" rx="6" fill="#1a1f2c" />
        <rect x="30" y="220" width="90" height="100" rx="6" fill="#1a1f2c" />
        <rect x="170" y="250" width="80" height="90" rx="6" fill="#182a1e" opacity="0.7" />
        <rect x="60" y="400" width="150" height="90" rx="6" fill="#1a1f2c" />
        {/* streets */}
        <g stroke="#232937" strokeWidth="10" strokeLinecap="round">
          <path d="M0 180 H270" /><path d="M0 360 H270" />
          <path d="M130 0 V540" /><path d="M20 0 V180" />
        </g>
        <g stroke="#2b3242" strokeWidth="1.5" strokeDasharray="6 8">
          <path d="M0 180 H270" /><path d="M130 0 V540" />
        </g>
        {/* delivery route */}
        <path id="ibajay-route" d="M215 120 C 150 150, 90 160, 70 220 C 50 280, 120 320, 135 380 C 145 420, 130 445, 105 465"
          fill="none" stroke="#F97316" strokeWidth="3" strokeDasharray="7 7" opacity="0.85" />
        {/* vendor pin */}
        <g transform="translate(215 120)">
          <circle r="14" fill="#F97316" opacity="0.18"><animate attributeName="r" values="10;18;10" dur="2.4s" repeatCount="indefinite" /></circle>
          <circle r="9" fill="#F97316" />
          <text x="0" y="3.5" textAnchor="middle" fontSize="9">🏠</text>
        </g>
        {/* customer pin */}
        <g transform="translate(105 465)">
          <circle r="14" fill="#E93A7D" opacity="0.18"><animate attributeName="r" values="10;18;10" dur="2.4s" begin="1.2s" repeatCount="indefinite" /></circle>
          <circle r="9" fill="#E93A7D" />
          <text x="0" y="3.5" textAnchor="middle" fontSize="9">📍</text>
        </g>
        {/* moving scooter */}
        <g>
          <circle r="10" fill="#FFD84D" opacity="0.25"><animate attributeName="r" values="8;14;8" dur="1.6s" repeatCount="indefinite" /></circle>
          <text fontSize="13" textAnchor="middle" dominantBaseline="middle">🛵
            <animateMotion dur="8s" repeatCount="indefinite" rotate="auto-reverse">
              <mpath href="#ibajay-route" />
            </animateMotion>
          </text>
        </g>
      </svg>
      {/* status chip */}
      <div className="absolute left-1/2 top-9 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F97316] px-3.5 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-ink shadow-lg anim-float">
        🛵 Out for delivery
      </div>
      {/* chat bubble */}
      <div className="absolute right-3 top-[46%] max-w-[120px] rounded-xl rounded-br-sm bg-white px-2.5 py-1.5 text-[8.5px] font-semibold text-[#141822] shadow-lg">
        Kain na taon! 🍚
        <span className="mt-0.5 block text-right text-[7px] font-medium text-black/60">vendor · now</span>
      </div>
      {/* ETA card */}
      <div className="absolute bottom-8 left-3 right-3 rounded-2xl bg-[#0d0d13]/95 p-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[8px] uppercase tracking-wider text-white/60">Arriving in</p>
            <p className="text-[16px] font-black text-white">8 min</p>
          </div>
          <div className="text-right">
            <p className="text-[8px] uppercase tracking-wider text-white/60">Order</p>
            <p className="text-[11px] font-bold text-white">#142</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F97316]/15 text-sm">🛵</div>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-[#F97316] to-[#FBBF24]" />
        </div>
      </div>
    </div>
  );
}

export function ScholarMock() {
  // matches the real iSkolar portal (PrimeVue): light theme, blue #008bf3,
  // purple #A472FA, cyan #4BF3FF, green #4EDDB9
  return (
    <div className="flex h-full flex-col bg-[#eef2f9] pt-8">
      {/* dark plate so the phone's status bar stays legible over this light UI */}
      <div className="absolute inset-x-0 top-0 h-7 bg-[#0F172A]" aria-hidden="true" />
      {/* gradient header — mirrors the login's gradient panel */}
      <div className="bg-gradient-to-br from-[#008bf3] to-[#A472FA] px-4 pb-4 pt-9 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-[12px] font-black">PM</div>
          <div className="flex-1">
            <p className="text-[11px] font-bold">Welcome back, iSkolar!</p>
            <p className="text-[8.5px] text-white/75">Log in to access your portal</p>
          </div>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[8px] font-bold">4th Yr · BSIT</span>
        </div>
        <p className="mt-3 bg-gradient-to-r from-[#4BF3FF] to-white bg-clip-text text-[10px] font-black uppercase tracking-[0.2em] text-transparent">
          Scholar Portal
        </p>
      </div>
      {/* requirement cards — PrimeVue-style white rounded cards */}
      <p className="px-4 pb-1.5 pt-3 text-[9px] font-bold uppercase tracking-widest text-[#6b7a90]">Semestral requirements</p>
      <div className="space-y-2 px-3.5">
        {[
          { name: "Grades slip — 1st Sem", due: "Submitted Feb 02", done: true },
          { name: "Certificate of enrollment", due: "Due Feb 20", done: false },
          { name: "Scholarship agreement", due: "Submitted Jan 15", done: true },
        ].map((d) => (
          <div key={d.name} className="rounded-xl border border-[#e2e8f4] bg-white p-2.5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black ${d.done ? "bg-[#4EDDB9]/20 text-[#1A9B56]" : "bg-[#f59e0b]/15 text-[#b45309]"}`}>
                {d.done ? "✓" : "!"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[9.5px] font-bold text-[#0d1321]">{d.name}</p>
                <p className="text-[8px] text-[#8492a6]">{d.due}</p>
              </div>
            </div>
            <div className="mt-2 flex justify-end">
              <span className={`rounded-md px-2.5 py-1 text-[8px] font-bold text-white ${d.done ? "bg-[#1A9B56]" : "bg-gradient-to-r from-[#008bf3] to-[#A472FA]"}`}>
                {d.done ? "View" : "Upload"}
              </span>
            </div>
          </div>
        ))}
      </div>
      {/* next event */}
      <p className="px-4 pb-1.5 pt-3 text-[9px] font-bold uppercase tracking-widest text-[#6b7a90]">Next event</p>
      <div className="mx-3.5 rounded-xl border border-[#e2e8f4] bg-white p-2.5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-gradient-to-br from-[#008bf3] to-[#A472FA] px-2 py-1 text-center text-white">
            <p className="text-[7px] font-black leading-none">FEB</p>
            <p className="text-[12px] font-black leading-tight">18</p>
          </div>
          <div>
            <p className="text-[9.5px] font-bold text-[#0d1321]">Scholars&apos; Development Seminar</p>
            <p className="text-[8px] text-[#8492a6]">9:00 AM · Kalibo Campus</p>
          </div>
        </div>
      </div>
      {/* bottom nav */}
      <div className="mt-auto flex items-center justify-around border-t border-[#e2e8f4] bg-white px-2 pb-4 pt-2">
        {["Home", "Docs", "Events", "Requests", "Profile"].map((n, i) => (
          <div key={n} className="flex flex-col items-center gap-0.5">
            <span className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-[#008bf3]" : "bg-[#c4cddd]"}`} />
            <span className={`text-[7px] font-semibold ${i === 0 ? "text-[#008bf3]" : "text-[#8492a6]"}`}>{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BlindspotCameraMock() {
  // Faithful to the real app: steel-blue chrome, cream BLINDSPOT eye wordmark,
  // green distance-aware boxes, monospace "Nearest" readout, cream control bar.
  const steel = "#38618C";
  const cream = "#E8D5B5";
  return (
    <div className="flex h-full flex-col pt-8" style={{ backgroundColor: steel }}>
      {/* wordmark bar */}
      <div className="flex items-center justify-center pb-2 pt-1">
        <p className="text-[15px] font-black tracking-[0.14em]" style={{ color: cream }}>
          BLINDSP<span className="relative inline-block">
            <span className="inline-block h-[11px] w-[13px] rounded-[50%_50%_50%_50%/60%_60%_40%_40%]" style={{ backgroundColor: cream }} />
            <span className="absolute left-1/2 top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1e3a5f]" />
          </span>T
        </p>
      </div>
      {/* viewfinder */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#dfe3e6] via-[#cfd4d8] to-[#b8bec4]" />
        {/* floor */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#aeb6bd]" />
        {/* person silhouette */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <div className="mx-auto h-8 w-8 rounded-full bg-[#caa27a]" />
          <div className="mx-auto mt-1 h-24 w-16 rounded-t-lg bg-[#c8a882]" />
          <div className="mx-auto mt-0.5 h-16 w-12 rounded-b-md bg-[#9aa1a8]" />
        </div>
        {/* nearest readout */}
        <p className="absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[8px]" style={{ color: cream }}>
          Nearest: Person ~61 cm
        </p>
        {/* detection box */}
        <div className="absolute border-2 border-[#22c55e]" style={{ left: "18%", top: "24%", width: "58%", height: "58%" }}>
          <span className="absolute -top-4 left-0 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[8px] text-white">
            Person 70% ~61 cm
          </span>
        </div>
      </div>
      {/* cream control bar */}
      <div className="mx-2 mb-3 mt-2 flex items-center justify-around rounded-t-2xl rounded-b-xl py-3" style={{ backgroundColor: cream }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#1e3a5f"><path d="M9 14V5l-7 7 7 7v-3.09L19 18V6L9 14z" transform="rotate(180 12 12)" /></svg>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#1e3a5f"><path d="M6 2h12l1 5H5l1-5zm1 7h10v13H7V9zm5 2a1 1 0 100 2 1 1 0 000-2zm0 4a1 1 0 100 2 1 1 0 000-2z" /></svg>
      </div>
    </div>
  );
}

export function BlindspotSplashMock() {
  // splash screen: steel blue, cream eye, GET STARTED pill
  const steel = "#38618C";
  const cream = "#E8D5B5";
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 pt-8" style={{ backgroundColor: steel }}>
      {/* eye logo */}
      <div className="relative">
        <svg width="86" height="52" viewBox="0 0 100 60">
          <path d="M4 30 Q30 4 50 4 Q70 4 96 30 L82 44 Q62 56 50 56 Q38 56 18 44 Z" fill={cream} />
          <circle cx="50" cy="32" r="17" fill="#1e3a5f" />
          <circle cx="50" cy="32" r="9" fill="#38618C" />
          <circle cx="42" cy="24" r="5" fill="#ffffff" />
        </svg>
      </div>
      <p className="text-[22px] font-bold tracking-[0.08em]" style={{ color: cream }}>BLINDSPOT</p>
      <div className="mt-2 w-[75%] rounded-full py-2.5 text-center text-[10px] font-extrabold tracking-widest text-[#1e3a5f]" style={{ backgroundColor: cream }}>
        GET STARTED
      </div>
    </div>
  );
}

export function AdminConsoleMock() {
  const bars = [42, 68, 51, 84, 62, 95, 78];
  return (
    <div className="flex h-full bg-[#f4f2ee] text-[#1a1a1f]">
      {/* sidebar */}
      <div className="flex w-[110px] shrink-0 flex-col bg-white border-r border-black/[0.06] px-2.5 py-3">
        <p className="flex items-center gap-1.5 px-1.5 pb-3 text-[10px] font-black">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#F97316] text-[9px] text-ink">🔥</span>
          IbajayEats
        </p>
        {[
          { label: "Dashboard", active: true },
          { label: "Orders" }, { label: "Vendors" }, { label: "Menu" }, { label: "Reviews" }, { label: "Promos" },
        ].map((n) => (
          <span key={n.label} className={`mb-0.5 rounded-md px-2 py-1.5 text-[8.5px] font-bold ${n.active ? "bg-[#F97316] text-ink" : "text-black/60"}`}>
            {n.label}
          </span>
        ))}
        <span className="mt-auto rounded-md bg-black/[0.04] px-2 py-1.5 text-[7.5px] font-semibold text-black/60">Admin · Piolo</span>
      </div>
      {/* main */}
      <div className="flex-1 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-black">Good morning, Piolo 👋</p>
          <span className="rounded-full bg-[#F97316]/10 px-2 py-1 text-[7.5px] font-bold text-[#F97316]">Live · WebSocket</span>
        </div>
        {/* stat cards */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[
            { label: "Orders today", value: "128", delta: "▲ 12%", c: "#16a34a" },
            { label: "GMV", value: "₱18,540", delta: "▲ 8%", c: "#16a34a" },
            { label: "Active vendors", value: "23", delta: "+2", c: "#F97316" },
          ].map((s) => (
            <div key={s.label} className="rounded-lg bg-white p-2 shadow-sm">
              <p className="text-[7px] font-bold uppercase tracking-wider text-black/60">{s.label}</p>
              <p className="text-[13px] font-black leading-tight">{s.value}</p>
              <p className="text-[7px] font-bold" style={{ color: s.c }}>{s.delta} vs yday</p>
            </div>
          ))}
        </div>
        {/* chart */}
        <div className="mt-2.5 rounded-lg bg-white p-2.5 shadow-sm">
          <p className="text-[8px] font-bold text-black/60">Orders this week</p>
          <div className="mt-2 flex h-16 items-end gap-1.5">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-[#F97316] to-[#FBBF24] origin-bottom anim-bar" style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }} />
            ))}
          </div>
        </div>
        {/* table */}
        <div className="mt-2.5 rounded-lg bg-white p-2.5 shadow-sm">
          <p className="text-[8px] font-bold text-black/60">Recent orders</p>
          <div className="mt-1.5 space-y-1 text-[8px] font-semibold">
            {[
              { id: "#128", who: "Bea M.", total: "₱265", st: "Delivered", c: "bg-green-100 text-green-700" },
              { id: "#129", who: "Marco R.", total: "₱190", st: "Preparing", c: "bg-amber-100 text-amber-700" },
              { id: "#130", who: "Jen V.", total: "₱75", st: "New", c: "bg-orange-100 text-orange-700" },
            ].map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b border-black/[0.04] pb-1 last:border-0 last:pb-0">
                <span className="w-8 font-black">{r.id}</span>
                <span className="flex-1 text-black/60">{r.who}</span>
                <span className="w-10 text-right">{r.total}</span>
                <span className={`ml-2 rounded px-1.5 py-0.5 text-[7px] font-bold ${r.c}`}>{r.st}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
