'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { aiApi } from '@/lib/api';
import { Loader2, AlertCircle, TrendingUp, Calendar, DollarSign, Lightbulb } from 'lucide-react';

interface PredictionResult {
  id: string;
  expectedYield: number;
  yieldUnit: string;
  harvestDate: {
    earliest: string;
    optimal: string;
    latest: string;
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

interface Prediction {
  id: string;
  crop: string;
  region: string;
  plantingDate: string;
  farmSize: number;
  expectedYield: number | null;
  yieldUnit: string | null;
  priceMin: number | null;
  priceMax: number | null;
  currency: string;
  bestSellingPeriod: string | null;
  recommendations: string[];
  createdAt: string;
}

const popularCrops = [
  'Maïs',
  'Riz',
  'Manioc',
  'Igname',
  'Tomate',
  'Oignon',
  'Cacao',
  'Café',
  'Coton',
  'Arachide',
  'Haricot',
  'Banane plantain',
];

const irrigationTypes = ['Pluviale', 'Goutte à goutte', 'Aspersion', 'Gravité', 'Submersion'];

const soilTypes = ['Argileux', 'Sableux', 'Limoneux', 'Humifère', 'Calcaire'];

export default function HarvestPredictionsPage() {
  const [formData, setFormData] = useState({
    crop: '',
    region: '',
    plantingDate: '',
    farmSize: '',
    soilType: '',
    irrigationType: '',
    previousYield: '',
  });
  const [result, setResult] = useState<PredictionResult | null>(null);

  const queryClient = useQueryClient();

  const { data: predictions, isLoading: loadingHistory } = useQuery({
    queryKey: ['predictions'],
    queryFn: () => aiApi.getUserPredictions(10),
  });

  const createPrediction = useMutation({
    mutationFn: (data: any) => aiApi.createPrediction(data),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['predictions'] });
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      crop: formData.crop,
      region: formData.region,
      plantingDate: formData.plantingDate,
      farmSize: parseFloat(formData.farmSize),
      locale: 'fr',
      soilType: formData.soilType || undefined,
      irrigationType: formData.irrigationType || undefined,
      previousYield: formData.previousYield ? parseFloat(formData.previousYield) : undefined,
    };

    createPrediction.mutate(data);
  };

  const resetForm = () => {
    setFormData({
      crop: '',
      region: '',
      plantingDate: '',
      farmSize: '',
      soilType: '',
      irrigationType: '',
      previousYield: '',
    });
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Prédictions de Récoltes</h1>
          <p className="text-gray-600 mt-2">
            Obtenez des prévisions de rendement et des insights marché avec l'IA
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Nouvelle Prédiction</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Culture *
                </label>
                <select
                  name="crop"
                  value={formData.crop}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Sélectionnez une culture</option>
                  {popularCrops.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Région *</label>
                <input
                  type="text"
                  name="region"
                  value={formData.region}
                  onChange={handleChange}
                  required
                  placeholder="Ex: Dakar, Abidjan, Yaoundé..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de plantation *
                </label>
                <input
                  type="date"
                  name="plantingDate"
                  value={formData.plantingDate}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taille de la ferme (hectares) *
                </label>
                <input
                  type="number"
                  name="farmSize"
                  value={formData.farmSize}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.1"
                  placeholder="Ex: 2.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de sol (optionnel)
                </label>
                <select
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Sélectionnez un type de sol</option>
                  {soilTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type d'irrigation (optionnel)
                </label>
                <select
                  name="irrigationType"
                  value={formData.irrigationType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Sélectionnez un type d'irrigation</option>
                  {irrigationTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rendement précédent (tonnes/ha) (optionnel)
                </label>
                <input
                  type="number"
                  name="previousYield"
                  value={formData.previousYield}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  placeholder="Ex: 3.2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={createPrediction.isPending}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {createPrediction.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  'Générer la prédiction'
                )}
              </button>
            </form>

            {createPrediction.isError && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-800 font-medium">Erreur de prédiction</p>
                  <p className="text-red-600 text-sm mt-1">
                    Une erreur est survenue. Veuillez réessayer.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {result && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-6">Résultat de la Prédiction</h2>

                <div className="space-y-6">
                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-800 mb-2">
                      <TrendingUp className="w-5 h-5" />
                      <h3 className="font-semibold">Rendement Attendu</h3>
                    </div>
                    <p className="text-3xl font-bold text-green-900">
                      {result.expectedYield.toFixed(2)} {result.yieldUnit}
                    </p>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-800 mb-3">
                      <Calendar className="w-5 h-5" />
                      <h3 className="font-semibold">Dates de Récolte</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Plus tôt:</span>
                        <span className="font-medium">
                          {new Date(result.harvestDate.earliest).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Optimal:</span>
                        <span className="font-medium text-green-700">
                          {new Date(result.harvestDate.optimal).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Plus tard:</span>
                        <span className="font-medium">
                          {new Date(result.harvestDate.latest).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-800 mb-3">
                      <DollarSign className="w-5 h-5" />
                      <h3 className="font-semibold">Fourchette de Prix</h3>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {result.priceRange.min.toLocaleString()} -{' '}
                      {result.priceRange.max.toLocaleString()} {result.priceRange.currency}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">{result.bestSellingPeriod}</p>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-800 mb-3">
                      <Lightbulb className="w-5 h-5" />
                      <h3 className="font-semibold">Recommandations</h3>
                    </div>
                    <ul className="space-y-2">
                      {result.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <span className="text-green-600 mt-1">•</span>
                          <span className="text-gray-700">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">Tendances du Marché</h3>
                    <p className="text-sm text-blue-800">{result.marketTrends}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Historique des Prédictions</h2>

              {loadingHistory ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-green-600" />
                </div>
              ) : predictions && predictions.length > 0 ? (
                <div className="space-y-4">
                  {predictions.map((prediction: Prediction) => (
                    <div
                      key={prediction.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{prediction.crop}</p>
                          <p className="text-sm text-gray-600">{prediction.region}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(prediction.createdAt).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        {prediction.expectedYield && (
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-700">
                              {prediction.expectedYield.toFixed(1)}
                            </p>
                            <p className="text-xs text-gray-500">{prediction.yieldUnit}</p>
                          </div>
                        )}
                      </div>
                      {prediction.priceMin && prediction.priceMax && (
                        <div className="mt-2 text-sm text-gray-600">
                          Prix: {prediction.priceMin.toLocaleString()} -{' '}
                          {prediction.priceMax.toLocaleString()} {prediction.currency}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Aucune prédiction pour le moment</p>
                  <p className="text-gray-500 text-sm mt-2">
                    Créez votre première prédiction de récolte
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
