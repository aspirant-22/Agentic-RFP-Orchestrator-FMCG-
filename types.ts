
export enum AgentRole {
  MAIN = 'Main Orchestrator',
  SALES = 'Sales Agent',
  TECHNICAL = 'Technical Agent',
  PRICING = 'Pricing Agent',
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
}

export interface FinalProposal {
  rfpId: string;
  matches: ProductMatch[];
  pricing: PricingItem[];
  grandTotal: number;
  summary: string;
}

export enum ProcessStage {
  IDLE = 0,
  SALES_SCANNING = 1,
  MAIN_ANALYZING = 2,
  TECHNICAL_MATCHING = 3,
  PRICING_CALCULATING = 4,
  COMPLETE = 5,
}
