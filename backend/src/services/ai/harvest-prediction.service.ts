import { openai } from './index';
import prisma from '../../config/database';
import { HARVEST_PREDICTION_PROMPT } from '../../prompts/harvest-prediction.prompt';

export interface PredictionRequest {
  userId: string;
  crop: string;
  region: string;
  plantingDate: Date;
  farmSize: number;
  locale: string;
  soilType?: string;
  irrigationType?: string;
  previousYield?: number;
}

export interface PredictionResult {
  id: string;
  expectedYield: number;
  yieldUnit: string;
  harvestDate: {
    earliest: Date;
    optimal: Date;
    latest: Date;
  };
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  bestSellingPeriod: string;
  recommendations: string[];
  marketTrends: string;
}

export async function predictHarvest(request: PredictionRequest): Promise<PredictionResult> {
  const systemPrompt = HARVEST_PREDICTION_PROMPT[request.locale] || HARVEST_PREDICTION_PROMPT.en;

  const userPrompt = `
Crop: ${request.crop}
Region: ${request.region}
Planting Date: ${request.plantingDate.toISOString().split('T')[0]}
Farm Size: ${request.farmSize} hectares
${request.soilType ? `Soil Type: ${request.soilType}` : ''}
${request.irrigationType ? `Irrigation: ${request.irrigationType}` : ''}
${request.previousYield ? `Previous Yield: ${request.previousYield}` : ''}
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');

  const prediction = await prisma.harvestPrediction.create({
    data: {
      userId: request.userId,
      crop: request.crop,
      region: request.region,
      plantingDate: request.plantingDate,
      farmSize: request.farmSize,
      expectedYield: result.expectedYield,
      yieldUnit: result.yieldUnit,
      priceMin: result.priceRange.min,
      priceMax: result.priceRange.max,
      currency: result.priceRange.currency || 'XAF',
      bestSellingPeriod: result.bestSellingPeriod,
      recommendations: result.recommendations || [],
      locale: request.locale,
    },
  });

  return {
    id: prediction.id,
    expectedYield: result.expectedYield,
    yieldUnit: result.yieldUnit,
    harvestDate: {
      earliest: new Date(result.harvestDate.earliest),
      optimal: new Date(result.harvestDate.optimal),
      latest: new Date(result.harvestDate.latest),
    },
    priceRange: {
      min: result.priceRange.min,
      max: result.priceRange.max,
      currency: result.priceRange.currency || 'XAF',
    },
    bestSellingPeriod: result.bestSellingPeriod,
    recommendations: result.recommendations || [],
    marketTrends: result.marketTrends,
  };
}

export async function getUserPredictions(userId: string, limit = 10) {
  return prisma.harvestPrediction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function getPredictionById(id: string, userId: string) {
  return prisma.harvestPrediction.findFirst({
    where: { id, userId },
  });
}
