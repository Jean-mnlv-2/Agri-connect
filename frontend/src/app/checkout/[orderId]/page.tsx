'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import PaymentCheckout from '@/components/PaymentCheckout';

interface Order {
  id: string;
  orderNumber: string;
  totalAmount: number;
  currency: string;
  paymentMethod: 'MOBILE_MONEY_MTN' | 'MOBILE_MONEY_ORANGE';
  paymentStatus: string;
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Impossible de récupérer la commande');
      }

      const data = await response.json();
      setOrder(data);
      setLoading(false);
    } catch (err) {
      console.error('Erreur de récupération de la commande:', err);
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setTimeout(() => {
      router.push(`/orders/${orderId}`);
    }, 2000);
  };

  const handlePaymentError = (errorMessage: string) => {
    console.error('Erreur de paiement:', errorMessage);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-semibold mb-2">Erreur</h2>
          <p className="text-red-600">{error || 'Commande non trouvée'}</p>
          <button
            onClick={() => router.push('/orders')}
            className="mt-4 text-blue-600 hover:text-blue-800 underline"
          >
            Retour aux commandes
          </button>
        </div>
      </div>
    );
  }

  if (order.paymentStatus !== 'PENDING') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-md">
          <h2 className="text-yellow-800 font-semibold mb-2">
            Cette commande a déjà été traitée
          </h2>
          <p className="text-yellow-600 mb-4">
            Statut actuel: {order.paymentStatus}
          </p>
          <button
            onClick={() => router.push(`/orders/${orderId}`)}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            Voir les détails de la commande
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <PaymentCheckout
        orderId={order.id}
        orderNumber={order.orderNumber}
        amount={order.totalAmount}
        currency={order.currency}
        paymentMethod={order.paymentMethod}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
      />
    </div>
  );
}
