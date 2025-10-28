import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Sparkles, ArrowRight, Wand2 } from 'lucide-react';
import { useStrategy } from '../contexts/StrategyContext';

const SAMPLE_PROMPTS = [
  'We are launching LumiGlow, a clean-beauty skincare serum for Gen Z women in the US who struggle with hormonal acne. Goal: drive DTC sales and reduce reliance on wholesale.',
  'Client: NimbusHQ, a workflow automation SaaS for mid-market finance teams in the UK. Goal: increase qualified demos and prove ROI to risk-averse stakeholders.',
  'Local boutique fitness studio expanding to Singapore CBD. Goal: fill weekday morning classes and build community loyalty among busy professionals.'
];

function BriefInput() {
  const navigate = useNavigate();
  const { generate, isGenerating, reset } = useStrategy();
  const [brief, setBrief] = useState('');
  const [error, setError] = useState('');

  const characterCount = brief.length;
  const insightHighlights = useMemo(
    () => [
      'Include the offer, audience, and growth hurdles so FunnelFlow can adapt.',
      'Mention the target region or markets for smarter media mix predictions.',
      'Call out CRM, content, or budget constraints to shape realistic tactics.',
    ],
    [],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!brief.trim()) {
      setError('Give FunnelFlow a short but rich brief so it can architect the funnel.');
      return;
    }

    setError('');
    reset();
    await generate(brief.trim());
    navigate('/strategy');
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-white">
      <header className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/30 via-transparent to-amber-400/20 blur-3xl" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-6 py-20">
          <div className="flex items-center gap-3 text-sm uppercase tracking-[0.3em] text-amber-200/80">
            <Sparkles className="h-4 w-4" />
            FunnelFlow AI
          </div>
          <h1 className="text-4xl font-semibold md:text-5xl">
            Drop the client brief.
            <br />
            <span className="text-amber-200">Get the full funnel war-plan.</span>
          </h1>
          <p className="max-w-3xl text-lg text-white/80">
            FunnelFlow analyses the business context, builds personas, architects an adaptive funnel, and packages it into a ready-to-pitch deck. No generic fluff—just the strategy an experienced performance marketer would ship.
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <form onSubmit={handleSubmit} className="flex h-full flex-col gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Client Brief</h2>
              <div className="flex items-center gap-3 text-sm text-white/60">
                <span>{characterCount} characters</span>
                <span className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-purple-500 to-amber-300"
                    style={{ width: `${Math.min(100, (characterCount / 600) * 100)}%` }}
                  />
                </span>
              </div>
            </div>

            <div className="flex-1">
              <textarea
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                placeholder="Describe the brand, audience, goal, and blockers. Eg: “Launching a DTC superfood brand for busy parents in Canada. Goal: drive subscriptions…”"
                className="min-h-[260px] w-full rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-base text-white placeholder-white/40 shadow-inner focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-200/40"
              />
              {error && <p className="mt-2 text-sm text-amber-300">{error}</p>}
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2 text-sm text-white/60">
                <Wand2 className="h-4 w-4 text-amber-300" />
                FunnelFlow drafts personas, channel mix, content plays, budgets, and KPIs automatically.
              </div>
              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 to-amber-300 px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-purple-500/30 transition hover:from-purple-400 hover:to-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Thinking like a strategist...
                  </>
                ) : (
                  <>
                    Generate Funnel <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <aside className="flex flex-col gap-6">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">How to brief</h3>
            <ul className="mt-4 space-y-4 text-sm text-white/70">
              {insightHighlights.map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span className="mt-1 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full bg-white/10 text-xs text-amber-200">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] via-transparent to-amber-200/10 p-6">
            <h3 className="text-sm font-semibold text-amber-200">Sample briefs</h3>
            <div className="mt-4 space-y-4 text-sm text-white/70">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setBrief(prompt)}
                  className="w-full rounded-2xl border border-white/5 bg-black/40 p-4 text-left transition hover:border-amber-300/60 hover:bg-black/60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default BriefInput;
