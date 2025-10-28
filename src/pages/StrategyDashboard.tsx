import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  ClipboardCheck,
  ClipboardCopy,
  FileText,
  Layers,
  PenSquare,
  Save,
  Users,
} from 'lucide-react';
import { useStrategy } from '../contexts/StrategyContext';
import { FunnelStage, StrategyResponse } from '../types/strategy';

const TABS = ['Personas', 'Funnel', 'Content', 'Budget', 'Forecast'] as const;
type TabKey = (typeof TABS)[number];

type EditableStageFields = keyof Pick<
  FunnelStage,
  | 'recommended_platforms'
  | 'content_examples'
  | 'kpis'
  | 'blog_topics'
  | 'faqs'
  | 'comparison_content'
  | 'offers'
>;

function splitToList(value: string): string[] {
  return value
    .split(/\n|,/) // allow comma or newline separated edits
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

interface StageCardProps {
  stage: FunnelStage;
  onUpdate: (stage: FunnelStage) => void;
}

function StageCard({ stage, onUpdate }: StageCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftObjective, setDraftObjective] = useState(stage.objective);
  const [draftFields, setDraftFields] = useState<Record<EditableStageFields, string>>({
    recommended_platforms: stage.recommended_platforms.join('\n'),
    content_examples: stage.content_examples.join('\n'),
    kpis: stage.kpis.join('\n'),
    blog_topics: stage.blog_topics?.join('\n') ?? '',
    faqs: stage.faqs?.join('\n') ?? '',
    comparison_content: stage.comparison_content?.join('\n') ?? '',
    offers: stage.offers?.join('\n') ?? '',
  });

  useEffect(() => {
    setDraftObjective(stage.objective);
    setDraftFields({
      recommended_platforms: stage.recommended_platforms.join('\n'),
      content_examples: stage.content_examples.join('\n'),
      kpis: stage.kpis.join('\n'),
      blog_topics: stage.blog_topics?.join('\n') ?? '',
      faqs: stage.faqs?.join('\n') ?? '',
      comparison_content: stage.comparison_content?.join('\n') ?? '',
      offers: stage.offers?.join('\n') ?? '',
    });
  }, [stage]);

  const handleSave = () => {
    const updatedStage: FunnelStage = {
      ...stage,
      objective: draftObjective.trim() || stage.objective,
      recommended_platforms: splitToList(draftFields.recommended_platforms),
      content_examples: splitToList(draftFields.content_examples),
      kpis: splitToList(draftFields.kpis),
      blog_topics: draftFields.blog_topics ? splitToList(draftFields.blog_topics) : undefined,
      faqs: draftFields.faqs ? splitToList(draftFields.faqs) : undefined,
      comparison_content: draftFields.comparison_content ? splitToList(draftFields.comparison_content) : undefined,
      offers: draftFields.offers ? splitToList(draftFields.offers) : undefined,
    };
    onUpdate(updatedStage);
    setIsEditing(false);
  };

  const listBlocks: { key: EditableStageFields; label: string; hidden?: boolean }[] = [
    { key: 'recommended_platforms', label: 'Platforms' },
    { key: 'content_examples', label: 'Content Plays' },
    { key: 'kpis', label: 'KPIs' },
    { key: 'blog_topics', label: 'Blog Topics', hidden: stage.name !== 'Consideration' },
    { key: 'faqs', label: 'FAQs', hidden: stage.name !== 'Consideration' },
    { key: 'comparison_content', label: 'Comparison Content', hidden: stage.name !== 'Consideration' },
    { key: 'offers', label: 'Offers', hidden: stage.name !== 'Conversion' },
  ];

  return (
    <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm uppercase tracking-[0.3em] text-white/60">{stage.name}</div>
          {!isEditing ? (
            <p className="mt-2 text-lg font-semibold text-white/90">{stage.objective}</p>
          ) : (
            <textarea
              value={draftObjective}
              onChange={(event) => setDraftObjective(event.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/40"
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (isEditing) {
              handleSave();
            } else {
              setIsEditing(true);
            }
          }}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:border-amber-300 hover:text-amber-200"
        >
          {isEditing ? <Save className="h-4 w-4" /> : <PenSquare className="h-4 w-4" />}
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-5 text-sm text-white/80">
        {listBlocks
          .filter((block) => !block.hidden)
          .map((block) => (
            <div key={block.key}>
              <div className="mb-2 text-xs uppercase tracking-[0.2em] text-white/50">{block.label}</div>
              {!isEditing ? (
                <ul className="space-y-1.5">
                  {(stage[block.key] as string[] | undefined)?.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-amber-200" />
                      <span>{item}</span>
                    </li>
                  )) || <li className="text-white/40">Add ideas once you edit this card.</li>}
                </ul>
              ) : (
                <textarea
                  value={draftFields[block.key]}
                  onChange={(event) =>
                    setDraftFields((prev) => ({
                      ...prev,
                      [block.key]: event.target.value,
                    }))
                  }
                  placeholder={block.key === 'offers' ? 'Add offers separated by new lines' : 'Add each item on a new line'}
                  className="min-h-[90px] w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/40"
                />
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

function StrategyDashboard() {
  const navigate = useNavigate();
  const { strategy, update } = useStrategy();
  const [activeTab, setActiveTab] = useState<TabKey>('Personas');
  const [editableStrategy, setEditableStrategy] = useState<StrategyResponse | null>(strategy);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');

  useEffect(() => {
    setEditableStrategy(strategy);
  }, [strategy]);

  if (!editableStrategy) {
    return null;
  }

  const { project_summary: summary, personas, funnel, budget_forecast: budget } = editableStrategy;

  const handleStageUpdate = (updatedStage: FunnelStage) => {
    setEditableStrategy((prev) => {
      if (!prev) return prev;
      const next: StrategyResponse = {
        ...prev,
        funnel: {
          ...prev.funnel,
          stages: prev.funnel.stages.map((stage) => (stage.name === updatedStage.name ? updatedStage : stage)),
        },
      };
      update(next);
      return next;
    });
  };

  const funnelColumns = useMemo(() => {
    const columnMap: Record<'Awareness' | 'Consideration' | 'Conversion', FunnelStage | undefined> = {
      Awareness: funnel.stages.find((stage) => stage.name === 'Awareness'),
      Consideration: funnel.stages.find((stage) => stage.name === 'Consideration'),
      Conversion: funnel.stages.find((stage) => stage.name === 'Conversion'),
    };
    return columnMap;
  }, [funnel.stages]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(editableStrategy, null, 2));
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 1500);
    } catch (error) {
      console.error('Copy failed', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#060708] text-white">
      <div className="border-b border-white/10 bg-[#0b0d11]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
          <div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-white/60 transition hover:border-amber-300 hover:text-amber-200"
            >
              <ArrowLeft className="h-3 w-3 transition group-hover:-translate-x-1" /> Brief Again
            </button>
            <h1 className="mt-4 text-3xl font-semibold text-white">
              {summary.brand_name}
            </h1>
            <p className="text-sm text-white/60">
              {summary.industry} · {summary.region} · {summary.goal}
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-purple-500 to-amber-300 text-black shadow-lg shadow-purple-500/30'
                      : 'border border-white/10 bg-white/5 text-white/60 hover:border-amber-200/60 hover:text-amber-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/presentation')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 to-amber-300 px-6 py-2 text-sm font-semibold text-black shadow-lg shadow-purple-500/30 transition hover:from-purple-400 hover:to-amber-200"
            >
              <FileText className="h-4 w-4" /> Generate Deck
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto grid max-w-7xl gap-8 px-6 py-10">
        <section className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/80 md:grid-cols-2">
          <div>
            <h2 className="text-xs uppercase tracking-[0.3em] text-white/50">Pain points surfaced</h2>
            <ul className="mt-3 space-y-2">
              {summary.pain_points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-amber-300" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs uppercase tracking-[0.3em] text-white/50">Assumptions</h2>
            <ul className="mt-3 space-y-2">
              {summary.assumptions.map((assumption) => (
                <li key={assumption} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-purple-400" />
                  <span>{assumption}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {activeTab === 'Personas' && (
          <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 md:grid-cols-3">
            {personas.map((persona) => (
              <div key={persona.name} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-amber-200">
                  <Users className="h-4 w-4" /> Persona
                </div>
                <h3 className="text-lg font-semibold text-white">{persona.name}</h3>
                <p className="text-sm text-white/60">Age {persona.age_range}</p>
                <div className="space-y-2 text-sm text-white/75">
                  <p><span className="font-semibold text-white">Motivation:</span> {persona.motivation}</p>
                  <p><span className="font-semibold text-white">Trigger:</span> {persona.trigger}</p>
                  <p><span className="font-semibold text-white">Barriers:</span> {persona.barriers}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Preferred platforms</p>
                  <ul className="mt-2 flex flex-wrap gap-2 text-xs text-white/70">
                    {persona.preferred_platforms.map((platform) => (
                      <li key={platform} className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        {platform}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </section>
        )}

        {activeTab === 'Funnel' && (
          <section className="grid gap-6 md:grid-cols-3">
            {(Object.entries(funnelColumns) as [keyof typeof funnelColumns, FunnelStage | undefined][]).map(([key, stage]) =>
              stage ? (
                <StageCard key={key} stage={stage} onUpdate={handleStageUpdate} />
              ) : (
                <div
                  key={key}
                  className="flex flex-col justify-center rounded-3xl border border-dashed border-white/10 bg-black/40 p-6 text-sm text-white/50"
                >
                  Missing {key} stage blueprint
                </div>
              ),
            )}
            <div className="md:col-span-3 rounded-3xl border border-white/10 bg-white/[0.02] p-6 text-sm text-white/80">
              <h2 className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/50">
                <Layers className="h-4 w-4" /> Funnel Connections
              </h2>
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {funnel.connections.map((connection) => (
                  <li key={`${connection.from}-${connection.to}`} className="rounded-2xl border border-white/5 bg-black/40 px-4 py-3">
                    <p className="text-sm text-white">
                      {connection.from} → {connection.to}
                    </p>
                    <p className="text-xs text-white/60">Hand-off type: {connection.type}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {activeTab === 'Content' && (
          <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8">
            {funnel.stages.map((stage) => (
              <div key={stage.name} className="rounded-2xl border border-white/10 bg-black/40 p-6">
                <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                  <ClipboardCheck className="h-4 w-4 text-amber-200" />
                  {stage.name} Content Blueprint
                </h3>
                <div className="mt-4 grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Signature Plays</p>
                    <ul className="mt-2 space-y-2 text-sm text-white/80">
                      {stage.content_examples.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-purple-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Platforms & KPIs</p>
                    <p className="mt-2 text-sm text-white/70">{stage.recommended_platforms.join(', ')}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.3em] text-white/50">Track</p>
                    <ul className="mt-2 space-y-1 text-sm text-white/70">
                      {stage.kpis.map((kpi) => (
                        <li key={kpi}>{kpi}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {stage.blog_topics && (
                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-white/50">Blog topics</p>
                      <ul className="mt-2 space-y-2 text-sm text-white/75">
                        {stage.blog_topics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-white/50">FAQs</p>
                      <ul className="mt-2 space-y-2 text-sm text-white/75">
                        {stage.faqs?.map((faq) => (
                          <li key={faq}>{faq}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-white/50">Comparison content</p>
                      <ul className="mt-2 space-y-2 text-sm text-white/75">
                        {stage.comparison_content?.map((comparison) => (
                          <li key={comparison}>{comparison}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
                {stage.offers && (
                  <div className="mt-6">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Conversion offers</p>
                    <ul className="mt-2 space-y-2 text-sm text-white/75">
                      {stage.offers.map((offer) => (
                        <li key={offer}>{offer}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {activeTab === 'Budget' && (
          <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-white">
            <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
              <div className="flex-1">
                <h3 className="flex items-center gap-2 text-base font-semibold">
                  <BarChart3 className="h-5 w-5 text-amber-200" /> Investment Blueprint
                </h3>
                <p className="mt-2 text-sm text-white/70">
                  Total recommended budget: <span className="font-semibold text-white">${budget.total_budget_estimate.toLocaleString()}</span>
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {Object.entries(budget.split_by_stage).map(([stage, amount]) => (
                    <div key={stage} className="rounded-2xl border border-white/10 bg-black/40 p-4">
                      <p className="text-xs uppercase tracking-[0.3em] text-white/50">{stage}</p>
                      <p className="mt-2 text-xl font-semibold text-white">${amount.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-sm uppercase tracking-[0.3em] text-white/50">Strategic Notes</h3>
                <ul className="mt-3 space-y-3 text-sm text-white/70">
                  {budget.calc_notes.map((note) => (
                    <li key={note} className="flex gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-purple-400" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'Forecast' && (
          <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-8 md:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                <ClipboardCheck className="h-4 w-4 text-amber-200" /> Performance Outlook
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Reach</p>
                  <p className="mt-2 text-xl font-semibold text-white">{budget.forecast.reach_range}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Clicks</p>
                  <p className="mt-2 text-xl font-semibold text-white">{budget.forecast.clicks_range}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Leads</p>
                  <p className="mt-2 text-xl font-semibold text-white">{budget.forecast.leads_range}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Avg CPL</p>
                  <p className="mt-2 text-xl font-semibold text-white">{budget.forecast.avg_cpl}</p>
                </div>
              </div>
            </div>
            <aside className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/40 p-6 text-sm text-white/70">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">Raw JSON output</p>
                <p className="mt-2 text-xs text-white/50">
                  Use this payload to feed your own dashboard or automation scripts.
                </p>
              </div>
              <pre className="max-h-64 overflow-auto rounded-xl bg-black/60 p-4 text-xs text-amber-100/90">
                {JSON.stringify(editableStrategy, null, 2)}
              </pre>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:border-amber-300 hover:text-amber-200"
              >
                <ClipboardCopy className="h-4 w-4" /> {copyState === 'copied' ? 'Copied!' : 'Copy JSON'}
              </button>
            </aside>
          </section>
        )}
      </main>
    </div>
  );
}

export default StrategyDashboard;
