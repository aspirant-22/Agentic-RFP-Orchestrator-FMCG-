
export enum AgentRole {
  MAIN = 'Main Orchestrator',
  SALES = 'Sales Agent',
  TECHNICAL = 'Technical Agent',
  PRICING = 'Pricing Agent',
  STRATEGIC = 'Strategic Analyst'
}

export interface LogMessage {
  id: string;
  role: AgentRole;
  message: string;
  timestamp: Date;
  type: 'info' | 'success' | 'action' | 'error';
}

export interface RFP {
  id: string;
  clientName: string;
  projectName: string;
  dueDate: string;
  status: 'Open' | 'Closed';
  requirementsSummary: string;
  productsRequired: Array<{
    name: string;
    spec: string;
    quantity: number;
  }>;
  testingRequirements: string[];
  sourceUrls?: string[];
  imageUrl?: string; // Optional image for the project
}

export interface CatalogProduct {
  sku: string;
  name: string;
  specs: Record<string, string | number>;
  basePrice: number;
  imageUrl?: string;
}

export interface ProductMatch {
  rfpItemName: string;
  recommendedSku: string;
  productName: string;
  imageUrl?: string;
  matchScore: number; // 0-100
  reasoning: string;
  specComparison: {
    feature: string;
    rfpReq: string;
    productSpec: string;
  }[];
  alternatives: Array<{
    sku: string;
    productName: string;
    matchScore: number;
    reasoning: string;
  }>;
}

export interface PricingItem {
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalMaterialCost: number;
  testingCost: number;
  testingCostBreakdown: Array<{
    name: string;
    cost: number;
  }>;
  totalLineItemCost: number;
  isNRE?: boolean; // New SKU development cost
}

export interface FinalProposal {
  rfpId: string;
  matches: ProductMatch[];
  pricing: PricingItem[];
  grandTotal: number;
  summary: string;
}

export interface StrategicInsights {
  goNoGoScore: {
    totalScore: number; // 0-100
    technicalFit: number;
    financialViability: number;
    clientHistory: number;
    recommendation: 'GO' | 'NO-GO' | 'REVIEW';
  };
  profitability: {
    estimatedMarginPercent: number;
    totalBidCost: number;
    breakdown: {
      material: number;
      services: number;
      newSkuRisk: number;
    };
  };
  competitorAnalysis: {
    ourBid: number;
    predictedCompetitorRangeLow: number;
    predictedCompetitorRangeHigh: number;
    marketPosition: 'Aggressive' | 'Competitive' | 'Premium';
  };
  gapAnalysis: Array<{
    missingSpec: string;
    quantityLost: number;
    impact: 'High' | 'Medium' | 'Low';
    estimatedDevCost: number;
    dateAdded: string;
  }>;
}

export enum ProcessStage {
  IDLE = 0,
  SALES_SCANNING = 1,
  MAIN_ANALYZING = 2,
  TECHNICAL_MATCHING = 3,
  PRICING_CALCULATING = 4,
  STRATEGIC_ANALYSIS = 5,
  COMPLETE = 6,
}