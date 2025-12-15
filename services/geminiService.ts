
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { RFP, ProductMatch, CatalogProduct, PricingItem, StrategicInsights } from "../types";
import { MOCK_CATALOG, SERVICE_PRICING } from "../constants";

// Initialize Gemini
// Note: In a real app, ensure API_KEY is set in your environment
const apiKey = process.env.API_KEY || 'YOUR_API_KEY_HERE';
const ai = new GoogleGenAI({ apiKey });

const modelName = 'gemini-2.5-flash';

// Helper to clean JSON string if Markdown is present
const cleanJson = (text: string) => {
  // Try to find JSON within code blocks first
  const match = text.match(/```json([\s\S]*?)```/);
  if (match) return match[1].trim();
  
  const match2 = text.match(/```([\s\S]*?)```/);
  if (match2) return match2[1].trim();

  // Fallback to stripping artifacts if no blocks found
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

/**
 * SALES AGENT: Scans (simulated) URLs and generates realistic RFPs.
 * Uses Google Search Grounding to find real tender info where possible.
 */
export const salesAgentScan = async (): Promise<RFP[]> => {
  const prompt = `
    You are an expert Sales Agent for an Industrial Electrical Manufacturer.
    Perform a Google Search to find active or recent tenders/RFPs (within the last 6 months) for electrical cables, wires, and FMEG in India.

    Focus on these specific sources and keywords:
    1. Power & Infrastructure PSUs: Power Grid Corporation of India (PGCIL), NTPC, BHEL. Keywords: "Supply of Power Cables", "EHV/HT/LT Cable Supply RFP".
    2. Railways & Metro: Indian Railways, DMRC, Metro Rail Corporations. Keywords: "Railway Electrification Cable Tender", "Signaling Cables RFP", "OFC supply for Metro".
    3. Government Portals: GeM, CPPP. Keywords: "Electric Wires", "Control & Power Cables".

    Based on the search results, formulate 2 detailed, realistic RFP entries in JSON format.
    If exact full details aren't in the snippets, infer realistic technical specifications for "productsRequired" (e.g., specific voltage, cable type like XLPE, conductor type) and "testingRequirements" (Type Test, Acceptance Test) based on the project type found.

    The JSON structure must be an array of objects with this exact schema:
    [
      {
        "id": "string",
        "clientName": "string",
        "projectName": "string",
        "dueDate": "YYYY-MM-DD",
        "status": "Open",
        "requirementsSummary": "string",
        "productsRequired": [{ "name": "string", "spec": "string", "quantity": number }],
        "testingRequirements": ["string"]
      }
    ]

    Return ONLY the JSON array inside a markdown code block.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseSchema and responseMimeType are NOT allowed with googleSearch
      }
    });

    // Extract Grounding Metadata (URLs)
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sourceUrls = groundingChunks
      .map((chunk: any) => chunk.web?.uri)
      .filter((uri: string) => uri);
    
    // Deduplicate URLs
    const uniqueUrls = [...new Set(sourceUrls)] as string[];

    const jsonText = cleanJson(response.text || '[]');
    let rfps: RFP[] = [];
    
    try {
        rfps = JSON.parse(jsonText);
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError, jsonText);
        // Fallback to empty if parsing fails, let the catch block below handle fallback data
        throw parseError;
    }

    // Attach found URLs to the RFPs for display
    return rfps.map(rfp => ({
      ...rfp,
      sourceUrls: uniqueUrls.slice(0, 5) // Attach top 5 relevant sources
    }));

  } catch (error) {
    console.error("Sales Agent Error:", error);
    // Fallback data if API fails or key is missing
    return [
      {
        id: "RFP-2024-001",
        clientName: "SolarCorp India",
        projectName: "Rajasthan Solar Park Ph-2",
        dueDate: "2024-12-15",
        status: "Open",
        requirementsSummary: "Supply of DC Solar cables for 50MW plant.",
        productsRequired: [
          { name: "DC Cable", spec: "4sqmm Tinned Copper XLPO", quantity: 50000 }
        ],
        testingRequirements: ["Type Test", "Acceptance Test (On-site)"],
        sourceUrls: ["https://gem.gov.in", "https://ntpc.co.in/tenders"]
      },
      {
        id: "RFP-2024-002",
        clientName: "Metro Rail Corp",
        projectName: "Phase 3 Extension Power Supply",
        dueDate: "2025-01-20",
        status: "Open",
        requirementsSummary: "HV and LV Power cables for underground stations.",
        productsRequired: [
            { name: "HV Cable", spec: "33kV Aluminum XLPE", quantity: 15000 },
            { name: "Control Cable", spec: "1.1kV 12 Core Copper", quantity: 8000 }
        ],
        testingRequirements: ["Routine Test", "Type Test"],
        sourceUrls: ["https://cppp.gov.in"]
      }
    ];
  }
};

/**
 * MAIN AGENT: Summarizes RFP for other agents.
 */
export const mainAgentSummarize = async (rfp: RFP): Promise<{ technicalSummary: string; pricingSummary: string }> => {
  const prompt = `
    You are the Main Orchestrator Agent.
    Analyze this RFP: ${JSON.stringify(rfp)}.
    
    1. Create a summary specifically for the Technical Team (focus on specs, materials, standards).
    2. Create a summary specifically for the Pricing Team (focus on quantities, testing requirements, commercial terms).
    
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { technicalSummary: "Error generating summary.", pricingSummary: "Error generating summary." };
  }
};

/**
 * TECHNICAL AGENT: Matches RFP specs to Catalog.
 */
export const technicalAgentMatch = async (rfp: RFP): Promise<ProductMatch[]> => {
  const prompt = `
    You are a Technical Agent.
    
    RFP Products Required:
    ${JSON.stringify(rfp.productsRequired)}
    
    Our Product Catalog (Mock Database):
    ${JSON.stringify(MOCK_CATALOG)}
    
    For EACH product in the RFP:
    1. Identify the Top 3 best matching SKUs from our catalog. You MUST select 3 distinct SKUs, even if the 2nd and 3rd are poor matches (<50% match). We need alternatives.
    2. For the #1 Best Match (Recommended SKU):
       - Calculate "matchScore" (0-100).
       - Provide reasoning.
       - Provide a spec comparison list.
    3. For the 2nd and 3rd matches (Alternatives):
       - Provide the SKU, Product Name, and Match Score.
       - Provide short reasoning.
    
    If even the best match is low (<50%), note that a "New SKU" is needed but still list the closest catalog items.
    
    Return valid JSON array of ProductMatch objects.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        rfpItemName: { type: Type.STRING },
        recommendedSku: { type: Type.STRING },
        productName: { type: Type.STRING },
        matchScore: { type: Type.NUMBER },
        reasoning: { type: Type.STRING },
        specComparison: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              feature: { type: Type.STRING },
              rfpReq: { type: Type.STRING },
              productSpec: { type: Type.STRING }
            }
          }
        },
        alternatives: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sku: { type: Type.STRING },
              productName: { type: Type.STRING },
              matchScore: { type: Type.NUMBER },
              reasoning: { type: Type.STRING },
            }
          }
        }
      }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    const matches: ProductMatch[] = JSON.parse(response.text || '[]');

    // Post-process matches to attach catalog images for display
    return matches.map(match => {
        const catalogItem = MOCK_CATALOG.find(c => c.sku === match.recommendedSku);
        return {
            ...match,
            imageUrl: catalogItem?.imageUrl // Attach image URL if found
        };
    });

  } catch (e) {
    console.error("Technical Agent Error", e);
    return [];
  }
};

/**
 * PRICING AGENT: Calculates final costs.
 */
export const pricingAgentCalculate = async (rfp: RFP, matches: ProductMatch[]): Promise<PricingItem[]> => {
  const prompt = `
    You are a Pricing Agent.
    
    RFP Testing Requirements: ${JSON.stringify(rfp.testingRequirements)}
    Service Pricing Table: ${JSON.stringify(SERVICE_PRICING)}
    
    Selected Products (Technical Team Output): ${JSON.stringify(matches)}
    RFP Quantities: ${JSON.stringify(rfp.productsRequired)}
    Catalog Data (Base Prices): ${JSON.stringify(MOCK_CATALOG)}
    
    Calculate the pricing for the proposal.
    For each matched product:
    1. Find base price from catalog.
    2. Multiply by quantity for Material Cost.
    3. Identify required tests from RFP Testing Requirements. Map them to the Service Pricing Table.
    4. Calculate Testing Cost Breakdown (list each test and its cost).
    5. CRITICAL: If the Technical Match Score is below 70%, add a "New SKU Development / NRE Charge" of ₹5,00,000 to the totalLineItemCost. Mark this item as 'isNRE: true'.
    6. Sum material, testing, and NRE costs for Total Line Item Cost.
    
    Return JSON array of PricingItem.
  `;

   const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        productName: { type: Type.STRING },
        sku: { type: Type.STRING },
        quantity: { type: Type.NUMBER },
        unitPrice: { type: Type.NUMBER },
        totalMaterialCost: { type: Type.NUMBER },
        testingCost: { type: Type.NUMBER },
        testingCostBreakdown: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              cost: { type: Type.NUMBER },
            }
          }
        },
        totalLineItemCost: { type: Type.NUMBER },
        isNRE: { type: Type.BOOLEAN, description: "True if New SKU Development cost was added" }
      }
    }
  };

  try {
     const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Pricing Agent Error", e);
    return [];
  }
};

/**
 * STRATEGIC ANALYST: Generates Scorecard, Profitability, and Competitor Analysis.
 */
export const generateStrategicInsights = async (rfp: RFP, matches: ProductMatch[], pricing: PricingItem[]): Promise<StrategicInsights> => {
  const prompt = `
    You are a Strategic Analyst Agent.
    Analyze the following data to provide executive insights.

    RFP: ${JSON.stringify(rfp)}
    Technical Matches: ${JSON.stringify(matches)}
    Pricing Data: ${JSON.stringify(pricing)}

    Tasks:
    1. **Go/No-Go Scorecard**: Calculate a score (0-100) based on:
       - Technical Fit (40% weight): Average matchScore of all items.
       - Financial Viability (40% weight): Are margins healthy? (Assume Base Cost is 80% of Unit Price).
       - Client History (20% weight): Simulate a score (70-90) for this client.
    
    2. **Profitability & Deviation**:
       - Calculate Estimated Margin % = (Total Bid - Total Costs) / Total Bid. (Simulate Total Costs as Material + Testing + 10% Overhead).
       - Breakdown the total bid into Material %, Services %, and Risk/NRE %.
    
    3. **Competitor Analysis (Simulated)**:
       - Based on the Grand Total of our bid, predict a "Winning Range" for competitors.
       - Usually competitors are +/- 5% of our price if we are competitive.
       - Determine our Market Position (Aggressive, Competitive, Premium).

    4. **Knowledge Hub / Gap Analysis**:
       - Identify items where matchScore < 70 (or flagged with NRE cost).
       - Create a list of "Missing Specs" or "New SKUs Needed".
       - Estimate Dev Cost (use the NRE charge if present, else 500000).

    Return JSON matching the StrategicInsights schema.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      goNoGoScore: {
        type: Type.OBJECT,
        properties: {
          totalScore: { type: Type.NUMBER },
          technicalFit: { type: Type.NUMBER },
          financialViability: { type: Type.NUMBER },
          clientHistory: { type: Type.NUMBER },
          recommendation: { type: Type.STRING, enum: ['GO', 'NO-GO', 'REVIEW'] }
        }
      },
      profitability: {
        type: Type.OBJECT,
        properties: {
          estimatedMarginPercent: { type: Type.NUMBER },
          totalBidCost: { type: Type.NUMBER },
          breakdown: {
            type: Type.OBJECT,
            properties: {
              material: { type: Type.NUMBER },
              services: { type: Type.NUMBER },
              newSkuRisk: { type: Type.NUMBER }
            }
          }
        }
      },
      competitorAnalysis: {
        type: Type.OBJECT,
        properties: {
          ourBid: { type: Type.NUMBER },
          predictedCompetitorRangeLow: { type: Type.NUMBER },
          predictedCompetitorRangeHigh: { type: Type.NUMBER },
          marketPosition: { type: Type.STRING, enum: ['Aggressive', 'Competitive', 'Premium'] }
        }
      },
      gapAnalysis: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            missingSpec: { type: Type.STRING },
            quantityLost: { type: Type.NUMBER },
            impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
            estimatedDevCost: { type: Type.NUMBER },
            dateAdded: { type: Type.STRING }
          }
        }
      }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Strategic Analysis Error", e);
    // Return dummy default if fail
    return {
        goNoGoScore: { totalScore: 0, technicalFit: 0, financialViability: 0, clientHistory: 0, recommendation: 'REVIEW' },
        profitability: { estimatedMarginPercent: 0, totalBidCost: 0, breakdown: { material: 0, services: 0, newSkuRisk: 0 } },
        competitorAnalysis: { ourBid: 0, predictedCompetitorRangeLow: 0, predictedCompetitorRangeHigh: 0, marketPosition: 'Competitive' },
        gapAnalysis: []
    };
  }
};
