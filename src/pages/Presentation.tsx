import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, MonitorPlay } from 'lucide-react';
import { useStrategy } from '../contexts/StrategyContext';

function Presentation() {
  const navigate = useNavigate();
  const { strategy } = useStrategy();

  if (!strategy) {
    return null;
  }

  const { project_summary: summary, presentation_outline: outline, ui_style: ui } = strategy;

  const handleExport = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#101014] text-white">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#101014]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">
          <div>
            <button
              type="button"
              onClick={() => navigate('/strategy')}
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-white/60 transition hover:border-amber-300 hover:text-amber-200"
            >
              <ArrowLeft className="h-3 w-3 transition group-hover:-translate-x-1" /> Back to Strategy
            </button>
            <h1 className="mt-3 text-3xl font-semibold text-white">FunnelFlow Deck — {summary.brand_name}</h1>
            <p className="text-sm text-white/60">
              {summary.industry} • {summary.region} • {summary.goal}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 to-amber-300 px-5 py-2 text-sm font-semibold text-black shadow-lg shadow-purple-500/30 transition hover:from-purple-400 hover:to-amber-200"
            >
              <Download className="h-4 w-4" /> Export PDF
            </button>
            <button
              type="button"
              onClick={() => navigate('/strategy')}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-white/70 transition hover:border-amber-200 hover:text-amber-200"
            >
              <MonitorPlay className="h-4 w-4" /> Live Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10">
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/70">
          <h2 className="text-xs uppercase tracking-[0.3em] text-white/50">Brand Context</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">Core offer</p>
              <p className="mt-1 text-base text-white/90">{summary.core_offer}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">Pain points</p>
              <ul className="mt-2 space-y-1">
                {summary.pain_points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">Assumptions</p>
              <ul className="mt-2 space-y-1">
                {summary.assumptions.map((assumption) => (
                  <li key={assumption}>{assumption}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">UI / brand mood</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-white/60">
                <span>{ui.theme}</span>
                <div className="flex overflow-hidden rounded-full border border-white/10">
                  {ui.palette.map((color) => (
                    <span key={color} className="h-6 w-8" style={{ backgroundColor: color }} />
                  ))}
                </div>
                <span>{ui.layout_hint}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6">
          {outline.slides.map((slide) => (
            <article
              key={slide.title}
              className="break-inside-avoid rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.04] via-transparent to-amber-200/10 p-8 shadow-lg shadow-black/20"
            >
              <h3 className="text-xl font-semibold text-white">{slide.title}</h3>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                {slide.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-amber-300" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

export default Presentation;
