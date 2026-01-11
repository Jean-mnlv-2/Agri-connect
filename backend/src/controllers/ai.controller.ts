import { Response } from 'express';
import * as plantDiagnostic from '../services/ai/plant-diagnostic.service';
import * as harvestPrediction from '../services/ai/harvest-prediction.service';
import { AuthRequest } from '../middleware/auth.middleware';

export const createDiagnostic = async (req: AuthRequest, res: Response) => {
  try {
    const { cropType, symptoms, locale = 'fr' } = req.body;
    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.imageUrl;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image required' });
    }

    const result = await plantDiagnostic.analyzePlant({
      userId: req.user!.id,
      imageUrl,
      locale,
      cropType,
      symptoms,
    });

    res.json(result);
  } catch (error) {
    console.error('Diagnostic error:', error);
    res.status(500).json({ error: 'Failed to analyze plant' });
  }
};

export const getUserDiagnostics = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const diagnostics = await plantDiagnostic.getUserDiagnostics(req.user!.id, limit);
    res.json(diagnostics);
  } catch (error) {
    console.error('Get diagnostics error:', error);
    res.status(500).json({ error: 'Failed to fetch diagnostics' });
  }
};

export const getDiagnostic = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const diagnostic = await plantDiagnostic.getDiagnosticById(id, req.user!.id);

    if (!diagnostic) {
      return res.status(404).json({ error: 'Diagnostic not found' });
    }

    res.json(diagnostic);
  } catch (error) {
    console.error('Get diagnostic error:', error);
    res.status(500).json({ error: 'Failed to fetch diagnostic' });
  }
};

export const createPrediction = async (req: AuthRequest, res: Response) => {
  try {
    const {
      crop,
      region,
      plantingDate,
      farmSize,
      locale = 'fr',
      soilType,
      irrigationType,
      previousYield,
    } = req.body;

    if (!crop || !region || !plantingDate || !farmSize) {
      return res.status(400).json({
        error: 'Missing required fields: crop, region, plantingDate, farmSize',
      });
    }

    const result = await harvestPrediction.predictHarvest({
      userId: req.user!.id,
      crop,
      region,
      plantingDate: new Date(plantingDate),
      farmSize: parseFloat(farmSize),
      locale,
      soilType,
      irrigationType,
      previousYield: previousYield ? parseFloat(previousYield) : undefined,
    });

    res.json(result);
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ error: 'Failed to generate prediction' });
  }
};

export const getUserPredictions = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const predictions = await harvestPrediction.getUserPredictions(req.user!.id, limit);
    res.json(predictions);
  } catch (error) {
    console.error('Get predictions error:', error);
    res.status(500).json({ error: 'Failed to fetch predictions' });
  }
};

export const getPrediction = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const prediction = await harvestPrediction.getPredictionById(id, req.user!.id);

    if (!prediction) {
      return res.status(404).json({ error: 'Prediction not found' });
    }

    res.json(prediction);
  } catch (error) {
    console.error('Get prediction error:', error);
    res.status(500).json({ error: 'Failed to fetch prediction' });
  }
};
