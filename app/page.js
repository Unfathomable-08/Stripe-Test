'use client';

import { useState } from 'react';

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');

  const handleCheckout = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: "tshirt_basic",
          quantity: 2,
          paymentMethod: paymentMethod,
        }),
      });

      const { url, error } = await response.json();

      if (error) {
        alert(error);
        return;
      }

      // Redirect to Payment Gateway Checkout
      window.location.href = url;
    } catch (err) {
      console.error(err);
      alert('Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-700 p-4 text-white text-center">
            <h1 className="text-xl font-bold">Checkout</h1>
            <p className="text-blue-100 opacity-90 text-xs">Secure order for 2x T-Shirts</p>
          </div>

          <div className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-black">1</span>
              Payment Method
            </h2>
            
            <div className="space-y-3 mb-6">
              {/* Stripe Option */}
              <div 
                onClick={() => setPaymentMethod('stripe')}
                className={`relative flex items-center px-4 py-2 rounded-xl border-2 transition-all cursor-pointer group ${
                  paymentMethod === 'stripe' 
                    ? 'border-blue-600 bg-blue-50/50 shadow-sm' 
                    : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`font-bold text-lg ${paymentMethod === 'stripe' ? 'text-blue-600' : 'text-gray-700'}`}>Stripe</span>
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[9px] font-bold rounded uppercase">Global</span>
                  </div>
                  <p className="text-gray-500 text-xs">Cards, Apple Pay, Google Pay</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentMethod === 'stripe' ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                }`}>
                  {paymentMethod === 'stripe' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </div>

              {/* Safepay Option */}
              <div 
                onClick={() => setPaymentMethod('safepay')}
                className={`relative flex items-center px-4 py-2 rounded-xl border-2 transition-all cursor-pointer group ${
                  paymentMethod === 'safepay' 
                    ? 'border-teal-600 bg-teal-50/50 shadow-sm' 
                    : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`font-bold text-lg ${paymentMethod === 'safepay' ? 'text-teal-600' : 'text-gray-700'}`}>Safepay</span>
                    <span className="px-1.5 py-0.5 bg-teal-100 text-teal-600 text-[9px] font-bold rounded uppercase">Pakistan</span>
                  </div>
                  <p className="text-gray-500 text-xs">Bank Transfer, Wallets</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentMethod === 'safepay' ? 'border-teal-600 bg-teal-600' : 'border-gray-300'
                }`}>
                  {paymentMethod === 'safepay' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </div>
            </div>

            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-black">2</span>
              Order Summary
            </h2>
            
            <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-200">
                <div>
                  <h3 className="font-semibold text-gray-800 text-sm">T-Shirt (Basic)</h3>
                  <p className="text-gray-400 text-xs">Quantity: 2</p>
                </div>
                <span className="font-bold text-gray-800 text-sm">$59.98</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-extrabold text-xl text-blue-600">$59.98</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold transition-all transform hover:scale-[1.01] active:scale-95 shadow-lg flex items-center justify-center gap-2 ${
                paymentMethod === 'stripe' 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-teal-600 hover:bg-teal-700 text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <span>Pay Now</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
            
            <p className="text-center text-gray-400 text-[10px] mt-4">
              Securely encrypted payment processing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}



