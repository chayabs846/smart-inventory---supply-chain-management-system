/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

// Initialize the client only if the key is present to prevent module load failures.
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiInstance = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
  }
  return aiInstance;
}

interface ConsultingPayload {
  productName: string;
  sku: string;
  category: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  supplierName: string;
  reorderLevel: number;
  historicalSold: number[];
  forecastedSold: number[];
}

export async function generateAIConsultation(payload: ConsultingPayload): Promise<string> {
  const client = getGeminiClient();

  const prompt = `You are a Senior enterprise Supply Chain Management & Demand Forecasting AI Consultant. 
Analyze the following corporate telemetry and suggest a replenishment, pricing, or warehouse logistics plan.

PRODUCT PROFILE:
- Product Name: ${payload.productName}
- SKU: ${payload.sku}
- Category: ${payload.category}
- Current On-Hand Stock: ${payload.quantity} units
- Safety Reorder Level: ${payload.reorderLevel} units
- Cost Price: $${payload.costPrice.toFixed(2)} | Retail Price: $${payload.sellingPrice.toFixed(2)}
- Managed Supplier: ${payload.supplierName}

SALES RECORD HISTORY (Last 3 Quarters - Past 12 Months):
[${payload.historicalSold.join(", ")}] units per month (June 2025 - May 2026).

DEMAND MODEL FORECAST (Next 3 Months - June 2026 - August 2026):
Month 1: ${payload.forecastedSold[0]} units
Month 2: ${payload.forecastedSold[1]} units
Month 3: ${payload.forecastedSold[2]} units

Total Forecast Volume: ${payload.forecastedSold.reduce((a, b) => a + b, 0)} units.

Provide a highly professional executive report answering:
1. OVERSTOCK OR UNDERSTOCK DEFENSE Strategy: Analyze whether the safety reorder levels and current stock are sufficient or run a stockout/capital blockage threat.
2. OPTIMUM REORDER TIMELINE: Given the upcoming months' forecast, when and what quantity should we demand from the supplier?
3. MARGIN & PROFITABILITY OPTIMIZATION: Should we offer discounts, bundle, or increase prices to match the simulated volume trends?
Keep the output as clear, professional Markdown headings with bullet points, brief and concise (limit to 180 words). No preamble.`;

  if (!client) {
    return generateFallbackConsultation(payload);
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    
    if (response.text) {
      return response.text;
    }
  } catch (error) {
    console.warn("Gemini API call failed, using rule-based consultation model fallback.", error);
  }

  return generateFallbackConsultation(payload);
}

function generateFallbackConsultation(payload: ConsultingPayload): string {
  const currentLevel = payload.quantity;
  const reorderPoint = payload.reorderLevel;
  const nextMonthForecast = payload.forecastedSold[0];
  const threeMonthForecastTotal = payload.forecastedSold.reduce((a, b) => a + b, 0);

  let defenseText = "";
  let reorderAdvice = "";
  let financialAdvice = "";

  // 1. Stock Status Analysis
  if (currentLevel <= reorderPoint) {
    defenseText = `- **Stockout Alert (High Risk):** On-hand inventory (${currentLevel} units) is below safety bounds (${reorderPoint} units). This requires immediate replenishment to avoid order rejection.`;
  } else if (currentLevel > threeMonthForecastTotal * 1.5) {
    defenseText = `- **Capital Blockage Alert:** On-hand level (${currentLevel} units) exceeds 150% of 3-month forecast requirement (${threeMonthForecastTotal} units). Recommending temporary holding of subsequent PO rounds to de-utilize warehouse space.`;
  } else {
    defenseText = `- **Optimal Equilibrium achieved:** On-hand stock (${currentLevel}) provides perfect buffer for near-term cycles without tying up cash flow.`;
  }

  // 2. Reordering Strategy
  const neededStock = Math.max(0, threeMonthForecastTotal - currentLevel);
  if (neededStock > 0) {
    reorderAdvice = `- **Next PO Order Planning:** Issue Purchase Order to **${payload.supplierName}** for approximately **${neededStock + Math.round(reorderPoint * 0.5)} units** by mid-June. This covers predicted sales and maintains the safety safety buffer.`;
  } else {
    reorderAdvice = `- **PO Postponement Suggested:** Safety and forecast limits are met. Hold off on creating active POs until the first week of July to reassess actual throughput.`;
  }

  // 3. Margin Insights
  const markupPercent = ((payload.sellingPrice - payload.costPrice) / payload.costPrice) * 100;
  if (markupPercent > 100) {
    financialAdvice = `- **Margin Optimization:** Currently executing a high gross margin (${markupPercent.toFixed(1)}%). Consider a targeted volume-tier discount (e.g. 10% off for bundle orders) if seasonal velocity experiences summer recessions.`;
  } else {
    financialAdvice = `- **Operational Efficiency:** Stable margin profile. Maintain current retail pricing ($${payload.sellingPrice.toFixed(2)}) but negotiate unit volume contract price reductions with '${payload.supplierName}' to expand profit yields.`;
  }

  return `### AI Demand Analytics & Replenishment Insights (${payload.sku})

#### 1. Understock & Overstock Defense
${defenseText}

#### 2. Reorder Timeline & Procurement Planning
${reorderAdvice}

#### 3. Financial & Margin Insights
${financialAdvice}`;
}
