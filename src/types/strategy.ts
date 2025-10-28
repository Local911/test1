export interface ProjectSummary {
  brand_name: string;
  industry: string;
  region: string;
  goal: string;
  pain_points: string[];
  core_offer: string;
  assumptions: string[];
}

export interface Persona {
  name: string;
  age_range: string;
  motivation: string;
  trigger: string;
  barriers: string;
  preferred_platforms: string[];
}

export interface FunnelStage {
  name: 'Awareness' | 'Consideration' | 'Conversion';
  objective: string;
  recommended_platforms: string[];
  content_examples: string[];
  kpis: string[];
  blog_topics?: string[];
  faqs?: string[];
  comparison_content?: string[];
  offers?: string[];
}

export interface FunnelConnection {
  from: 'Awareness' | 'Consideration';
  to: 'Consideration' | 'Conversion';
  type: string;
}

export interface FunnelPlan {
  stages: FunnelStage[];
  connections: FunnelConnection[];
}

export interface BudgetForecast {
  total_budget_estimate: number;
  split_by_stage: {
    awareness: number;
    consideration: number;
    conversion: number;
  };
  forecast: {
    reach_range: string;
    clicks_range: string;
    leads_range: string;
    avg_cpl: string;
  };
  calc_notes: string[];
}

export interface PresentationSlide {
  title: string;
  points: string[];
}

export interface PresentationOutline {
  slides: PresentationSlide[];
}

export interface UIStyle {
  theme: string;
  palette: string[];
  layout_hint: string;
}

export interface StrategyResponse {
  project_summary: ProjectSummary;
  personas: Persona[];
  funnel: FunnelPlan;
  budget_forecast: BudgetForecast;
  presentation_outline: PresentationOutline;
  ui_style: UIStyle;
}
