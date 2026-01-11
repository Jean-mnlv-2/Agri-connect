'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { aiApi } from '@/lib/api';
import { Upload, Camera, Loader2, AlertCircle, CheckCircle, X } from 'lucide-react';

interface DiagnosticResult {
  id: string;
  disease: string | null;
  confidence: number;
  description: string;
  treatment: string;
  prevention: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  isHealthy: boolean;
}

interface Diagnostic {
  id: string;
  disease: string | null;
  confidence: number;
  description: string;
  treatment: string;
  prevention: string[];
  severity: string;
  imageUrl: string;
  createdAt: string;
}

const severityColors = {
  low: 'bg-green-100 text-green-800 border-green-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  critical: 'bg-red-100 text-red-800 border-red-300',
};

export default function PlantDiagnosticsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropType, setCropType] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  const queryClient = useQueryClient();

  const { data: diagnostics, isLoading: loadingHistory } = useQuery({
    queryKey: ['diagnostics'],
    queryFn: () => aiApi.getUserDiagnostics(10),
  });

  const createDiagnostic = useMutation({
    mutationFn: (formData: FormData) => aiApi.createDiagnostic(formData),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['diagnostics'] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('locale', 'fr');
    if (cropType) formData.append('cropType', cropType);
    if (symptoms) formData.append('symptoms', symptoms);

    createDiagnostic.mutate(formData);
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setCropType('');
    setSymptoms('');
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Diagnostic des Plantes</h1>
          <p className="text-gray-600 mt-2">
            Téléchargez une photo de votre plante pour obtenir un diagnostic IA
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Nouvelle Analyse</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Photo de la plante
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors">
                  {previewUrl ? (
                    <div className="relative">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={resetForm}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <label className="cursor-pointer">
                        <span className="text-green-600 hover:text-green-700 font-medium">
                          Choisir une photo
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-gray-500 text-sm mt-2">
                        ou prenez une photo avec votre appareil
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de culture (optionnel)
                </label>
                <input
                  type="text"
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  placeholder="Ex: Tomate, Maïs, Manioc..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Symptômes observés (optionnel)
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Décrivez les symptômes que vous observez..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedFile || createDiagnostic.isPending}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {createDiagnostic.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyse en cours...
                  </>
                ) : (
                  'Analyser la plante'
                )}
              </button>
            </form>

            {createDiagnostic.isError && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-800 font-medium">Erreur d'analyse</p>
                  <p className="text-red-600 text-sm mt-1">
                    Une erreur est survenue. Veuillez réessayer.
                  </p>
                </div>
              </div>
            )}

            {result && (
              <div className="mt-6 bg-white border-2 border-gray-200 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold">Résultat du Diagnostic</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium border ${
                      severityColors[result.severity]
                    }`}
                  >
                    {result.severity === 'low' && 'Faible'}
                    {result.severity === 'medium' && 'Modéré'}
                    {result.severity === 'high' && 'Élevé'}
                    {result.severity === 'critical' && 'Critique'}
                  </span>
                </div>

                {result.isHealthy ? (
                  <div className="flex items-center gap-3 text-green-700 bg-green-50 p-4 rounded-lg mb-4">
                    <CheckCircle className="w-6 h-6" />
                    <p className="font-medium">Plante en bonne santé !</p>
                  </div>
                ) : (
                  <div className="mb-4">
                    <p className="text-gray-700 font-medium">
                      Maladie détectée: <span className="text-red-600">{result.disease}</span>
                    </p>
                    <p className="text-gray-600 text-sm mt-1">
                      Confiance: {Math.round(result.confidence * 100)}%
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                    <p className="text-gray-700">{result.description}</p>
                  </div>

                  {!result.isHealthy && (
                    <>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Traitement</h4>
                        <p className="text-gray-700">{result.treatment}</p>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Prévention</h4>
                        <ul className="list-disc list-inside space-y-1">
                          {result.prevention.map((item, index) => (
                            <li key={index} className="text-gray-700">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Historique des Diagnostics</h2>

            {loadingHistory ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : diagnostics && diagnostics.length > 0 ? (
              <div className="space-y-4">
                {diagnostics.map((diagnostic: Diagnostic) => (
                  <div
                    key={diagnostic.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {diagnostic.disease || 'Plante saine'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(diagnostic.createdAt).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          severityColors[diagnostic.severity as keyof typeof severityColors]
                        }`}
                      >
                        {diagnostic.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{diagnostic.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Camera className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Aucun diagnostic pour le moment</p>
                <p className="text-gray-500 text-sm mt-2">
                  Commencez par analyser votre première plante
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
