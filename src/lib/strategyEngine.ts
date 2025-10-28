import { StrategyResponse, Persona, FunnelStage } from '../types/strategy';

interface ParsedBrief {
  brandName: string;
  industry: string;
  region: string;
  goal: string;
  painPoints: string[];
  coreOffer: string;
  assumptions: string[];
  audienceType: 'b2b' | 'b2c';
  audienceTraits: string[];
}

const GOAL_KEYWORDS: Record<string, string[]> = {
  Awareness: ['awareness', 'visibility', 'reach', 'buzz', 'recognition'],
  Leads: ['lead', 'pipeline', 'acquisition', 'signup', 'enquiry', 'inquiry'],
  Sales: ['sale', 'revenue', 'conversion', 'purchase', 'customers'],
  Engagement: ['engagement', 'community', 'interaction', 'retention', 'loyalty'],
};

const REGION_KEYWORDS: { region: string; patterns: RegExp[] }[] = [
  { region: 'United States', patterns: [/\busa\b/i, /united states/i, /us market/i] },
  { region: 'United Kingdom', patterns: [/uk\b/i, /united kingdom/i, /british/i] },
  { region: 'Canada', patterns: [/canada/i, /canadian/i] },
  { region: 'Australia', patterns: [/australia/i, /australian/i] },
  { region: 'Singapore', patterns: [/singapore/i] },
  { region: 'Middle East', patterns: [/middle east/i, /uae/i, /dubai/i, /saudi/i] },
  { region: 'Europe', patterns: [/europe/i, /eu market/i] },
  { region: 'Latin America', patterns: [/latin america/i, /latam/i, /brazil/i, /mexico/i] },
  { region: 'India', patterns: [/india/i, /indian/i] },
  { region: 'Global', patterns: [/global/i, /worldwide/i, /international/i] },
];

const INDUSTRY_CATALOGUE = [
  { label: 'SaaS & Software', keywords: ['saas', 'software', 'platform', 'app', 'tool'] },
  { label: 'E-commerce & Retail', keywords: ['ecommerce', 'retail', 'store', 'shop', 'merchandise', 'boutique'] },
  { label: 'Health & Wellness', keywords: ['wellness', 'health', 'fitness', 'med', 'therapy', 'clinic'] },
  { label: 'Financial Services & Fintech', keywords: ['fintech', 'finance', 'bank', 'investment', 'wealth', 'credit'] },
  { label: 'Education & EdTech', keywords: ['education', 'edtech', 'course', 'learning', 'academy', 'school'] },
  { label: 'Hospitality & Travel', keywords: ['hotel', 'hospitality', 'travel', 'tour', 'airline', 'resort'] },
  { label: 'Sustainability & Green Tech', keywords: ['sustainable', 'eco', 'green', 'climate', 'solar', 'renewable'] },
  { label: 'Consumer Lifestyle & Beauty', keywords: ['beauty', 'skincare', 'lifestyle', 'fashion', 'cosmetic', 'makeup'] },
  { label: 'Food & Beverage', keywords: ['restaurant', 'food', 'beverage', 'drink', 'cafe'] },
  { label: 'Real Estate & PropTech', keywords: ['real estate', 'property', 'proptech', 'brokerage'] },
];

const AUDIENCE_TRAITS = [
  { trait: 'Gen Z digital natives', keywords: ['gen z', 'teen', 'college', 'student', 'young adult'] },
  { trait: 'Millennial professionals', keywords: ['millennial', 'young professional', 'urban professional'] },
  { trait: 'Parents & caregivers', keywords: ['parent', 'mom', 'dad', 'family', 'caregiver'] },
  { trait: 'High-intent researchers', keywords: ['enterprise', 'b2b', 'procurement', 'decision maker', 'director', 'vp'] },
  { trait: 'Price-sensitive buyers', keywords: ['budget', 'affordable', 'cost', 'pricing'] },
  { trait: 'Sustainability-focused audience', keywords: ['sustainable', 'eco', 'green', 'climate'] },
  { trait: 'Health-conscious seekers', keywords: ['health', 'wellness', 'fitness', 'nutrition'] },
];

const DEFAULT_ASSUMPTIONS = [
  'Assumes pixel/event tracking is in place for paid channels.',
  'Assumes landing experiences can be customised per stage within 2 weeks.',
];

const STAGE_ORDER: ('Awareness' | 'Consideration' | 'Conversion')[] = [
  'Awareness',
  'Consideration',
  'Conversion',
];

function sentenceSplit(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function extractBrandName(brief: string): string {
  const explicit = brief.match(/(?:brand|company|client|product|startup)\s*(?:name|called|is|:)?\s*([A-Z][A-Za-z0-9 &'-]{2,})/i);
  if (explicit?.[1]) {
    return explicit[1].trim();
  }

  const firstSentence = sentenceSplit(brief)[0] ?? '';
  const candidate = firstSentence
    .split(/[,;-]/)[0]
    .split(/\s+/)
    .find((word) => /^[A-Z][A-Za-z0-9&'-]{2,}$/.test(word));

  if (candidate) {
    return candidate;
  }

  return 'Client Brand';
}

function detectGoal(brief: string): string {
  const lower = brief.toLowerCase();
  for (const [goal, keywords] of Object.entries(GOAL_KEYWORDS)) {
    if (keywords.some((keyword) => lower.includes(keyword))) {
      switch (goal) {
        case 'Awareness':
          return 'Brand Awareness & Reach';
        case 'Leads':
          return 'Demand & Lead Generation';
        case 'Sales':
          return 'Sales & Direct Conversions';
        case 'Engagement':
          return 'Community & Loyalty Growth';
        default:
          return 'Growth';
      }
    }
  }
  return 'Demand & Lead Generation';
}

function detectRegion(brief: string): string {
  for (const entry of REGION_KEYWORDS) {
    if (entry.patterns.some((pattern) => pattern.test(brief))) {
      return entry.region;
    }
  }
  return 'Global';
}

function detectIndustry(brief: string): string {
  const lower = brief.toLowerCase();
  for (const entry of INDUSTRY_CATALOGUE) {
    if (entry.keywords.some((keyword) => lower.includes(keyword))) {
      return entry.label;
    }
  }
  const firstSentence = sentenceSplit(brief)[0] ?? '';
  return firstSentence.length > 0 ? `${firstSentence.split(' ').slice(0, 5).join(' ')} (General)` : 'Emerging Venture';
}

function detectAudienceType(brief: string): 'b2b' | 'b2c' {
  const lower = brief.toLowerCase();
  if (/(business|b2b|enterprise|corporate|smb|it team|hr team|procurement)/i.test(lower)) {
    return 'b2b';
  }
  return 'b2c';
}

function detectAudienceTraits(brief: string): string[] {
  const lower = brief.toLowerCase();
  const traits: string[] = [];
  for (const entry of AUDIENCE_TRAITS) {
    if (entry.keywords.some((keyword) => lower.includes(keyword))) {
      traits.push(entry.trait);
    }
  }
  if (traits.length === 0) {
    traits.push('Digitally savvy researchers');
  }
  return traits;
}

function extractPainPoints(brief: string): string[] {
  const sentences = sentenceSplit(brief);
  const painPointKeywords = ['struggle', 'challenge', 'need', 'pain', 'stuck', 'issue', 'problem', 'lack', 'barrier'];
  const points = sentences
    .filter((sentence) => painPointKeywords.some((keyword) => sentence.toLowerCase().includes(keyword)))
    .map((sentence) => sentence.replace(/^[0-9]+[.)\-\s]+/, '').trim());

  if (points.length === 0) {
    points.push('Need a differentiated funnel that attracts and converts the right buyers quickly.');
  }

  return points.slice(0, 4);
}

function extractCoreOffer(brief: string): string {
  const sentences = sentenceSplit(brief);
  const offerSentence = sentences.find((sentence) =>
    /(offer|provide|sell|launch|introduc|deliver|help|enable|platform)/i.test(sentence)
  );

  if (offerSentence) {
    return offerSentence;
  }

  const firstSentence = sentences[0];
  return firstSentence ?? 'High-value solution designed to solve the stated challenges.';
}

function parseBrief(brief: string): ParsedBrief {
  const brandName = extractBrandName(brief);
  const goal = detectGoal(brief);
  const industry = detectIndustry(brief);
  const region = detectRegion(brief);
  const painPoints = extractPainPoints(brief);
  const coreOffer = extractCoreOffer(brief);
  const audienceType = detectAudienceType(brief);
  const audienceTraits = detectAudienceTraits(brief);

  const assumptions = [...DEFAULT_ASSUMPTIONS];
  if (!/crm|marketing automation|hubspot|salesforce/i.test(brief)) {
    assumptions.push('CRM or marketing automation is available for lead capture and nurturing.');
  }
  if (!/analytics|tracking|pixel/i.test(brief)) {
    assumptions.push('Tracking & analytics stack can be configured for cross-channel attribution.');
  }

  return {
    brandName,
    goal,
    industry,
    region,
    painPoints,
    coreOffer,
    assumptions,
    audienceType,
    audienceTraits,
  };
}

function personaNameFromTrait(trait: string, index: number): string {
  const descriptor = trait.replace(/\b(digital|audience|buyers|seekers)\b/gi, '').trim();
  const templates = ['Navigator', 'Insider', 'Activator'];
  const suffix = templates[index % templates.length];
  return `${descriptor || 'Market'} ${suffix}`.replace(/\s+/g, ' ').replace(/(^|\s)\w/g, (match) => match.toUpperCase());
}

function buildPersonas(parsed: ParsedBrief): Persona[] {
  const personas: Persona[] = [];
  const ageDefaults = parsed.audienceType === 'b2b' ? ['30-45', '35-50', '28-40'] : ['22-35', '28-45', '30-50'];
  const platformSets = parsed.audienceType === 'b2b'
    ? [
        ['LinkedIn', 'YouTube', 'Industry Newsletters'],
        ['Google Search', 'LinkedIn Groups', 'Webinars'],
        ['Email', 'Podcasts', 'Industry Slack Communities'],
      ]
    : [
        ['Instagram', 'TikTok', 'YouTube'],
        ['Google Search', 'Pinterest', 'Community Forums'],
        ['Email', 'SMS', 'Facebook Groups'],
      ];

  parsed.audienceTraits.slice(0, 3).forEach((trait, index) => {
    personas.push({
      name: personaNameFromTrait(trait, index),
      age_range: ageDefaults[index % ageDefaults.length],
      motivation:
        parsed.audienceType === 'b2b'
          ? 'Needs a proven solution to hit quarterly targets without disrupting operations.'
          : 'Wants an effortless way to improve their lifestyle with credible recommendations.',
      trigger:
        index === 0
          ? 'Sees a peer case study or social proof that validates the solution.'
          : 'Experiences a timely pain point that aligns with the offer promise.',
      barriers:
        parsed.audienceType === 'b2b'
          ? 'Skeptical about ROI claims and needs integration clarity before moving forward.'
          : 'Worries about value for money and wants reassurance from authentic voices.',
      preferred_platforms: platformSets[index % platformSets.length],
    });
  });

  if (personas.length < 2) {
    personas.push({
      name: 'In-Market Evaluator',
      age_range: parsed.audienceType === 'b2b' ? '32-48' : '27-42',
      motivation: 'Actively compares solutions to ensure the best fit for their exact scenario.',
      trigger: 'Receives a tailored message that mirrors their problem statement.',
      barriers: 'Overwhelmed by choices and unclear on tangible next steps.',
      preferred_platforms: parsed.audienceType === 'b2b' ? ['LinkedIn', 'Google Search', 'Email'] : ['Instagram', 'YouTube', 'Email'],
    });
  }

  return personas;
}

function determineStageWeights(goal: string): [number, number, number] {
  const lower = goal.toLowerCase();
  if (lower.includes('awareness')) {
    return [0.55, 0.3, 0.15];
  }
  if (lower.includes('loyalty') || lower.includes('community')) {
    return [0.3, 0.35, 0.35];
  }
  if (lower.includes('sales')) {
    return [0.35, 0.3, 0.35];
  }
  return [0.4, 0.35, 0.25];
}

function determineBaseBudget(parsed: ParsedBrief): number {
  const goalLower = parsed.goal.toLowerCase();
  if (parsed.audienceType === 'b2b') {
    return goalLower.includes('sales') ? 22000 : 18000;
  }
  if (goalLower.includes('awareness')) {
    return 14000;
  }
  if (goalLower.includes('sales')) {
    return 16000;
  }
  return 15000;
}

function platformStrategy(parsed: ParsedBrief) {
  if (parsed.audienceType === 'b2b') {
    return {
      awareness: ['LinkedIn Ads', 'YouTube Thought Leadership', 'Programmatic ABM Display'],
      consideration: ['Google Search (High Intent)', 'Industry Webinars', 'Comparison Landing Pages'],
      conversion: ['LinkedIn Retargeting', 'Email Sequences', 'Sales Development Outreach'],
    };
  }

  if (/beauty|fashion|lifestyle/i.test(parsed.industry)) {
    return {
      awareness: ['TikTok Creators', 'Instagram Reels', 'Pinterest Inspiration'],
      consideration: ['Instagram Guides', 'YouTube Tutorials', 'Influencer Live Sessions'],
      conversion: ['Meta Retargeting', 'SMS Drops', 'Creator Affiliate Offers'],
    };
  }

  if (/health|wellness|fitness/i.test(parsed.industry)) {
    return {
      awareness: ['YouTube Health Education', 'TikTok Wellness Tips', 'Podcast Sponsorships'],
      consideration: ['Blog Deep Dives', 'Email Drip Series', 'Community Challenges'],
      conversion: ['Landing Page with Proof', 'Free Assessment Funnel', 'Retargeting Carousels'],
    };
  }

  return {
    awareness: ['Meta Broad Reach', 'YouTube Storytelling', 'TikTok Spark Ads'],
    consideration: ['Google Search (Intent)', 'Email Nurture', 'Interactive Landing Experiences'],
    conversion: ['Dynamic Retargeting', 'On-site Personalisation', 'Limited-Time Offers'],
  };
}

function buildStageObjectives(parsed: ParsedBrief): Record<'Awareness' | 'Consideration' | 'Conversion', string> {
  return {
    Awareness:
      parsed.goal.toLowerCase().includes('awareness')
        ? 'Amplify the brand narrative to maximise qualified reach.'
        : 'Prime target audiences with a resonant problem-solution story.',
    Consideration:
      parsed.goal.toLowerCase().includes('sales')
        ? 'Engineer proof-driven touchpoints that reduce friction and comparison time.'
        : 'Provide depth, social proof, and personalised experiences to drive intent.',
    Conversion:
      parsed.goal.toLowerCase().includes('loyalty')
        ? 'Reinforce retention mechanics and community-driven follow-up moments.'
        : 'Remove final objections with compelling offers, urgency, and onboarding clarity.',
  };
}

function craftContentExamples(stage: 'Awareness' | 'Consideration' | 'Conversion', parsed: ParsedBrief): string[] {
  if (stage === 'Awareness') {
    return parsed.audienceType === 'b2b'
      ? [
          'LinkedIn carousel unpacking industry friction points with bold stats.',
          'YouTube hero video framing the cost of inaction for decision makers.',
          'Podcast guest spots featuring customer success stories.',
        ]
      : [
          '30-second TikTok/Reel highlighting the transformation story with fast cuts.',
          'YouTube bumper ad teasing the core promise with emotion-led storytelling.',
          'Interactive quiz or poll to surface pain points and collect zero-party data.',
        ];
  }

  if (stage === 'Consideration') {
    return parsed.audienceType === 'b2b'
      ? [
          'Deep-dive webinar featuring product strategist + customer champion.',
          'ROI calculator landing page with integration blueprint download.',
          'LinkedIn Document ad comparing current approach vs new workflow.',
        ]
      : [
          'YouTube long-form walkthrough showing before/after outcomes.',
          'Email nurture with user-generated proof stacked with data points.',
          'Pinterest storyboard or blog showcasing use-cases per persona.',
        ];
  }

  return parsed.audienceType === 'b2b'
    ? [
        '1:1 consult call offer with industry specialist + tailored ROI projection.',
        'Retargeting ads featuring limited-time implementation bonus.',
        'Behavioural email triggered when accounts revisit pricing assets.',
      ]
    : [
        'Dynamic retargeting ads featuring bundles, urgency, and social proof.',
        'SMS/email drop with time-limited incentive and simple CTA.',
        'Post-purchase flow prompting reviews, referrals, and loyalty opt-ins.',
      ];
}

function craftConsiderationContent(parsed: ParsedBrief) {
  const industryFocus = parsed.industry.toLowerCase();
  const blogTopics = [
    `How ${parsed.brandName} solves the core ${industryFocus} pain points with measurable ROI`,
    `Buyer checklist: signals that it's time to upgrade your ${industryFocus} approach`,
    `Real-life stories: customers achieving breakthroughs with ${parsed.brandName}`,
  ];

  const faqs = [
    `How does ${parsed.brandName} integrate with existing workflows?`,
    `What outcomes can teams expect in the first 90 days?`,
    `How does pricing scale for different ${industryFocus.includes('b2b') ? 'teams' : 'audiences'}?`,
  ];

  const comparisonContent = [
    `${parsed.brandName} vs legacy solutions: time-to-value comparison`,
    `Cost of doing nothing: quantifying the risk of staying with the status quo`,
    `Feature matrix for evaluators mapping ${parsed.brandName} against top alternatives`,
  ];

  return { blogTopics, faqs, comparisonContent };
}

function craftOffers(parsed: ParsedBrief): string[] {
  if (parsed.audienceType === 'b2b') {
    return [
      '30-day pilot program with implementation support and ROI checkpoint.',
      'Executive briefing deck customised for stakeholder buy-in.',
      'Performance guarantee tied to milestone KPIs and success metrics.',
    ];
  }

  if (parsed.goal.toLowerCase().includes('loyalty')) {
    return [
      'VIP community with early feature drops and referral rewards.',
      'Loyalty tiers unlocking curated experiences for repeat customers.',
      'Member-only events + shareable incentives for advocacy.',
    ];
  }

  return [
    'Limited-time bundle or add-on upgrade boosting perceived value.',
    'Risk-free trial with onboarding concierge and social proof sequences.',
    'Checkout urgency with cart recovery flows and flexible payment options.',
  ];
}

function buildFunnelStages(parsed: ParsedBrief): FunnelStage[] {
  const objectives = buildStageObjectives(parsed);
  const platformSets = platformStrategy(parsed);
  const stages: FunnelStage[] = [];
  const considerationExtras = craftConsiderationContent(parsed);

  STAGE_ORDER.forEach((stage) => {
    const contentExamples = craftContentExamples(stage, parsed);
    const baseStage: FunnelStage = {
      name: stage,
      objective: objectives[stage],
      recommended_platforms: platformSets[stage.toLowerCase() as 'awareness' | 'consideration' | 'conversion'] ?? [],
      content_examples: contentExamples,
      kpis:
        stage === 'Awareness'
          ? ['Reach & unique users', 'Video completion rate', 'Qualified site traffic share']
          : stage === 'Consideration'
            ? ['Landing page engagement', 'Content downloads/registrations', 'Remarketing list growth']
            : ['Conversion rate', 'Cost per acquisition/lead', 'Pipeline or revenue attribution'],
    };

    if (stage === 'Consideration') {
      baseStage.blog_topics = considerationExtras.blogTopics;
      baseStage.faqs = considerationExtras.faqs;
      baseStage.comparison_content = considerationExtras.comparisonContent;
    }

    if (stage === 'Conversion') {
      baseStage.offers = craftOffers(parsed);
    }

    stages.push(baseStage);
  });

  return stages;
}

function formatCurrency(value: number): number {
  return Math.round(value);
}

function buildBudget(parsed: ParsedBrief, stages: FunnelStage[]): StrategyResponse['budget_forecast'] {
  const baseBudget = determineBaseBudget(parsed);
  const weights = determineStageWeights(parsed.goal);
  const allocations = {
    awareness: formatCurrency(baseBudget * weights[0]),
    consideration: formatCurrency(baseBudget * weights[1]),
    conversion: formatCurrency(baseBudget * weights[2]),
  };
  const total = allocations.awareness + allocations.consideration + allocations.conversion;

  const awarenessCpm = parsed.audienceType === 'b2b' ? 28 : 18;
  const cpc = parsed.audienceType === 'b2b' ? 5.2 : 2.4;
  const cpl = parsed.audienceType === 'b2b' ? 120 : 55;

  const minReach = Math.round((allocations.awareness / awarenessCpm) * 1000 * 0.8);
  const maxReach = Math.round((allocations.awareness / awarenessCpm) * 1000 * 1.2);
  const minClicks = Math.round((total / cpc) * 0.75);
  const maxClicks = Math.round((total / cpc) * 1.15);
  const avgLeads = Math.round((allocations.conversion / cpl) * 1.05);
  const leadRangeLow = Math.round(avgLeads * 0.8);
  const leadRangeHigh = Math.round(avgLeads * 1.2);

  return {
    total_budget_estimate: total,
    split_by_stage: allocations,
    forecast: {
      reach_range: `${minReach.toLocaleString()} - ${maxReach.toLocaleString()}`,
      clicks_range: `${minClicks.toLocaleString()} - ${maxClicks.toLocaleString()}`,
      leads_range: `${leadRangeLow.toLocaleString()} - ${leadRangeHigh.toLocaleString()}`,
      avg_cpl: `$${Math.round(allocations.conversion / Math.max(leadRangeLow, 1))}`,
    },
    calc_notes: [
      `Assumes blended CPM of $${awarenessCpm} and CPC of $${cpc} for the ${parsed.audienceType.toUpperCase()} mix.`,
      'Forecast is calibrated using conservative 0.8x and aggressive 1.2x multipliers.',
      `Lead projections based on conversion stage investment of $${allocations.conversion.toLocaleString()} and offer strength.`,
      `KPIs should be reviewed bi-weekly with creative refresh cadence tied to ${stages[0]?.recommended_platforms?.[0] ?? 'priority channels'}.`,
    ],
  };
}

function buildPresentation(parsed: ParsedBrief, personas: Persona[], stages: FunnelStage[], budget: StrategyResponse['budget_forecast']): StrategyResponse['presentation_outline'] {
  const funnelSummary = stages.map((stage) => `${stage.name}: ${stage.objective}`).join(' | ');
  return {
    slides: [
      {
        title: 'Client Goal & Overview',
        points: [
          `Brand: ${parsed.brandName}`,
          `Primary goal: ${parsed.goal}`,
          `Region focus: ${parsed.region}`,
          `Core offer: ${parsed.coreOffer}`,
        ],
      },
      {
        title: 'Audience Personas',
        points: personas.map((persona) => `${persona.name} — ${persona.motivation}`),
      },
      {
        title: 'Funnel Strategy',
        points: [funnelSummary, 'Connections: Awareness → Consideration → Conversion with behaviour-triggered retargeting.'],
      },
      {
        title: 'Awareness Plan',
        points: [
          `Platforms: ${stages[0]?.recommended_platforms.join(', ')}`,
          `Content: ${stages[0]?.content_examples[0] ?? ''}`,
          `KPIs: ${stages[0]?.kpis.join(', ')}`,
        ].filter(Boolean),
      },
      {
        title: 'Consideration Plan',
        points: [
          `Platforms: ${stages[1]?.recommended_platforms.join(', ')}`,
          `Hero content: ${stages[1]?.content_examples[0] ?? ''}`,
          `Key resources: ${stages[1]?.blog_topics?.[0] ?? ''}`,
        ].filter(Boolean),
      },
      {
        title: 'Conversion Plan & Offer',
        points: [
          `Conversion mechanics: ${stages[2]?.offers?.[0] ?? ''}`,
          `Retargeting focus: ${stages[2]?.recommended_platforms.join(', ')}`,
          `KPIs: ${stages[2]?.kpis.join(', ')}`,
        ].filter(Boolean),
      },
      {
        title: 'Budget & KPIs',
        points: [
          `Total budget: $${budget.total_budget_estimate.toLocaleString()}`,
          `Split (A/C/C): ${budget.split_by_stage.awareness}/${budget.split_by_stage.consideration}/${budget.split_by_stage.conversion}`,
          `Forecast reach: ${budget.forecast.reach_range}`,
        ],
      },
      {
        title: 'Next Steps',
        points: [
          'Align stakeholders on funnel sequencing and creative timeline.',
          'Activate tracking infrastructure + audience lists before launch.',
          'Schedule optimisation sprints every 14 days with cross-channel data.',
        ],
      },
    ],
  };
}

export function generateStrategy(brief: string): StrategyResponse {
  const parsed = parseBrief(brief);
  const personas = buildPersonas(parsed);
  const stages = buildFunnelStages(parsed);
  const budget = buildBudget(parsed, stages);
  const presentation = buildPresentation(parsed, personas, stages, budget);

  return {
    project_summary: {
      brand_name: parsed.brandName,
      industry: parsed.industry,
      region: parsed.region,
      goal: parsed.goal,
      pain_points: parsed.painPoints,
      core_offer: parsed.coreOffer,
      assumptions: parsed.assumptions,
    },
    personas,
    funnel: {
      stages,
      connections: [
        { from: 'Awareness', to: 'Consideration', type: 'Traffic' },
        { from: 'Consideration', to: 'Conversion', type: 'Lead Flow' },
      ],
    },
    budget_forecast: budget,
    presentation_outline: presentation,
    ui_style: {
      theme: 'Modern agency dashboard',
      palette: ['#1E1E1E', '#C4B8A0', '#FFFFFF'],
      layout_hint: '3-column funnel with interactive cards',
    },
  };
}
