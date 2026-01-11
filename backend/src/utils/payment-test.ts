import { getPaymentProvider } from '../services/payment';

export async function testMTNPayment() {
  console.log('Testing MTN Mobile Money...');
  
  const provider = getPaymentProvider('MOBILE_MONEY_MTN');
  
  const result = await provider.initiate({
    amount: 1000,
    currency: 'XAF',
    phoneNumber: '+237650000001',
    orderId: 'test_order_123',
    description: 'Test payment for AgriConnect',
    callbackUrl: 'http://localhost:4000/api/payments/webhooks/mtn',
  });
  
  console.log('Payment initiation result:', result);
  
  if (result.success && result.transactionId) {
    console.log('Checking payment status...');
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const status = await provider.checkStatus(result.transactionId);
    console.log('Payment status:', status);
  }
}

export async function testOrangePayment() {
  console.log('Testing Orange Money...');
  
  const provider = getPaymentProvider('MOBILE_MONEY_ORANGE');
  
  const result = await provider.initiate({
    amount: 1000,
    currency: 'XAF',
    phoneNumber: '+237690000001',
    orderId: 'test_order_456',
    description: 'Test payment for AgriConnect',
    callbackUrl: 'http://localhost:4000/api/payments/webhooks/orange',
  });
  
  console.log('Payment initiation result:', result);
  
  if (result.success && result.transactionId) {
    console.log('Checking payment status...');
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const status = await provider.checkStatus(result.transactionId);
    console.log('Payment status:', status);
  }
}

if (require.main === module) {
  console.log('=== AgriConnect Payment Integration Tests ===\n');
  
  testMTNPayment()
    .then(() => {
      console.log('\n---\n');
      return testOrangePayment();
    })
    .then(() => {
      console.log('\n=== Tests Complete ===');
    })
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}
