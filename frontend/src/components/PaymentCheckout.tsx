'use client';

import { useState, useEffect } from 'react';

interface PaymentCheckoutProps {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  paymentMethod: 'MOBILE_MONEY_MTN' | 'MOBILE_MONEY_ORANGE';
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

type PaymentStatus = 'idle' | 'initiating' | 'pending' | 'success' | 'failed';

export default function PaymentCheckout({
  orderId,
  orderNumber,
  amount,
  currency,
  paymentMethod,
  onSuccess,
  onError,
}: PaymentCheckoutProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [message, setMessage] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const getPaymentMethodName = () => {
    return paymentMethod === 'MOBILE_MONEY_MTN' ? 'MTN Mobile Money' : 'Orange Money';
  };

  const getPaymentMethodColor = () => {
    return paymentMethod === 'MOBILE_MONEY_MTN' ? 'bg-yellow-500' : 'bg-orange-500';
  };

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.startsWith('237')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('0')) {
      return `+237${cleaned.substring(1)}`;
    } else if (cleaned.length > 0) {
      return `+237${cleaned}`;
    }
    return value;
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhoneNumber(value);
  };

  const initiatePayment = async () => {
    try {
      setStatus('initiating');
      setMessage('Initialisation du paiement...');

      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Non authentifié');
      }

      const formattedPhone = formatPhoneNumber(phoneNumber);

      const response = await fetch(`/api/payments/orders/${orderId}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          phoneNumber: formattedPhone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Échec de l\'initiation du paiement');
      }

      if (data.success) {
        setTransactionId(data.transactionId);
        setStatus('pending');
        setMessage('Veuillez confirmer le paiement sur votre téléphone');
        startPolling();
      } else {
        throw new Error(data.message || 'Échec du paiement');
      }
    } catch (error) {
      console.error('Erreur de paiement:', error);
      setStatus('failed');
      setMessage(error instanceof Error ? error.message : 'Échec du paiement');
      if (onError) {
        onError(error instanceof Error ? error.message : 'Échec du paiement');
      }
    }
  };

  const checkPaymentStatus = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`/api/payments/orders/${orderId}/payment-status`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.paymentStatus === 'SUCCESSFUL') {
        setStatus('success');
        setMessage('Paiement réussi!');
        if (onSuccess) {
          onSuccess();
        }
        return true;
      } else if (data.paymentStatus === 'FAILED') {
        setStatus('failed');
        setMessage(`Échec du paiement: ${data.reason || 'Raison inconnue'}`);
        if (onError) {
          onError(data.reason || 'Échec du paiement');
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur de vérification du statut:', error);
      return false;
    }
  };

  const startPolling = () => {
    let attempts = 0;
    const maxAttempts = 24;

    const pollInterval = setInterval(async () => {
      attempts++;
      const completed = await checkPaymentStatus();

      if (completed || attempts >= maxAttempts) {
        clearInterval(pollInterval);
        if (attempts >= maxAttempts && status === 'pending') {
          setStatus('failed');
          setMessage('Délai d\'attente dépassé. Veuillez vérifier le statut manuellement.');
        }
      }
    }, 5000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    initiatePayment();
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Paiement Mobile Money</h2>
        <div className="text-sm text-gray-600">
          <p>Commande: {orderNumber}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {amount.toLocaleString()} {currency}
          </p>
        </div>
      </div>

      <div className={`${getPaymentMethodColor()} text-white px-4 py-2 rounded-lg mb-6 text-center font-semibold`}>
        {getPaymentMethodName()}
      </div>

      {status === 'idle' || status === 'initiating' ? (
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
              Numéro de téléphone Mobile Money
            </label>
            <input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={handlePhoneNumberChange}
              placeholder="+237 6XX XXX XXX"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              disabled={status === 'initiating'}
            />
            <p className="text-xs text-gray-500 mt-1">
              Format: +237670000000 ou 670000000
            </p>
          </div>

          <button
            type="submit"
            disabled={status === 'initiating' || !phoneNumber}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {status === 'initiating' ? 'Initialisation...' : 'Payer maintenant'}
          </button>
        </form>
      ) : (
        <div className="text-center">
          {status === 'pending' && (
            <div className="mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-lg font-semibold text-gray-800 mb-2">
                En attente de confirmation
              </p>
              <p className="text-sm text-gray-600 mb-4">{message}</p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  1. Vérifiez votre téléphone<br />
                  2. Entrez votre code PIN Mobile Money<br />
                  3. Confirmez le paiement
                </p>
              </div>
              <button
                onClick={checkPaymentStatus}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
              >
                Vérifier le statut maintenant
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="mb-4">
              <div className="text-green-600 text-6xl mb-4">✓</div>
              <p className="text-lg font-semibold text-gray-800 mb-2">Paiement réussi!</p>
              <p className="text-sm text-gray-600">{message}</p>
              {transactionId && (
                <p className="text-xs text-gray-500 mt-2">ID: {transactionId}</p>
              )}
            </div>
          )}

          {status === 'failed' && (
            <div className="mb-4">
              <div className="text-red-600 text-6xl mb-4">✗</div>
              <p className="text-lg font-semibold text-gray-800 mb-2">Échec du paiement</p>
              <p className="text-sm text-gray-600 mb-4">{message}</p>
              <button
                onClick={() => {
                  setStatus('idle');
                  setMessage('');
                  setPhoneNumber('');
                }}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Réessayer
              </button>
            </div>
          )}
        </div>
      )}

      {(status === 'idle' || status === 'failed') && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Instructions:</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Assurez-vous d\'avoir un solde suffisant</li>
            <li>• Entrez le numéro Mobile Money à débiter</li>
            <li>• Vous recevrez une invite USSD sur votre téléphone</li>
            <li>• Entrez votre code PIN pour confirmer</li>
            <li>• La confirmation prend généralement 10-30 secondes</li>
          </ul>
        </div>
      )}
    </div>
  );
}
