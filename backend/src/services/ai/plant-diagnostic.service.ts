import { openai } from './index';
import prisma from '../../config/database';
import { PLANT_DIAGNOSTIC_PROMPT } from '../../prompts/plant-diagnostic.prompt';

export interface DiagnosticRequest {
  userId: string;
  imageUrl: string;
  locale: string;
  cropType?: string;
  symptoms?: string;
}

export interface DiagnosticResult {
  id: string;
  disease: string | null;
  confidence: number;
  description: string;
  treatment: string;
  prevention: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  isHealthy: boolean;
}

export async function analyzePlant(request: DiagnosticRequest): Promise<DiagnosticResult> {
  const { userId, imageUrl, locale, cropType, symptoms } = request;

  const systemPrompt = PLANT_DIAGNOSTIC_PROMPT[locale] || PLANT_DIAGNOSTIC_PROMPT.en;

  const userContent = [
    {
      type: 'image_url' as const,
      image_url: {
        url: imageUrl,
        detail: 'high' as const,
      },
    },
    {
      type: 'text' as const,
      text: cropType
        ? `Crop type: ${cropType}. ${symptoms ? `Observed symptoms: ${symptoms}` : ''}`
        : symptoms || 'Analyze this plant image for diseases.',
    },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');

  const diagnostic = await prisma.plantDiagnostic.create({
    data: {
      userId,
      imageUrl,
      disease: result.disease,
      confidence: result.confidence,
      description: result.description,
      treatment: result.treatment,
      prevention: result.prevention || [],
      severity: result.severity,
      locale,
      provider: 'openai',
    },
  });

  return {
    id: diagnostic.id,
    disease: result.disease,
    confidence: result.confidence,
    description: result.description,
    treatment: result.treatment,
    prevention: result.prevention || [],
    severity: result.severity,
    isHealthy: result.disease === null || result.disease === 'healthy',
  };
}

export async function getUserDiagnostics(userId: string, limit = 10) {
  return prisma.plantDiagnostic.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function getDiagnosticById(id: string, userId: string) {
  return prisma.plantDiagnostic.findFirst({
    where: { id, userId },
  });
}
