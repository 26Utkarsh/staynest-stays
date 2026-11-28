import { useState } from 'react';
import { ShieldCheck, X, CreditCard, Smartphone, Building } from 'lucide-react';
import { formatINR } from '../api/client';

interface MockRazorpayModalProps {
  open: boolean;
  amountInPaise: number;
  orderId: string;
  listingTitle: string;
  userEmail: string;
  onSuccess: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function MockRazorpayModal({
  open,
  amountInPaise,
  orderId,
  listingTitle,
  userEmail,
  onSuccess,
  onClose,
}: MockRazorpayModalProps) {
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  async function handleSimulatePay() {
    setProcessing(true);
    try {
      await onSuccess({
        razorpay_order_id: orderId,
        razorpay_payment_id: `pay_mock_${Date.now()}`,
        razorpay_signature: `sig_mock_${Date.now()}`,
      });
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-neutral-200 dark:border-[#1F1F1F] animate-modal-3d text-neutral-900 dark:text-[#EDEDED]">
        <div className="bg-[#072654] dark:bg-[#0B1E38] text-white px-6 py-5 flex items-center justify-between border-b border-blue-900/40">
          <div>
            <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
              StayNest Sandbox Checkout (Test Mode)
            </p>
            <h3 className="font-bold text-lg mt-0.5 truncate max-w-[260px]">{listingTitle}</h3>
            <p className="text-xs text-blue-200 mt-0.5">{userEmail}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-baseline justify-between bg-neutral-50 dark:bg-[#141414] px-4 py-3 rounded-xl border border-neutral-200 dark:border-[#262626]">
            <span className="text-sm text-neutral-600 dark:text-[#9CA3AF]">Total Payable</span>
            <span className="text-xl font-bold text-neutral-900 dark:text-[#EDEDED]">
              {formatINR(amountInPaise / 100)}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-[#9CA3AF]">
              Select Test Payment Method
            </p>
            {[
              { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
              { id: 'card', label: 'Credit / Debit Card (•••• 4242)', icon: CreditCard },
              { id: 'netbanking', label: 'Netbanking (HDFC / ICICI / SBI)', icon: Building },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id as 'upi' | 'card' | 'netbanking')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm font-medium transition min-h-[44px] cursor-pointer ${
                  method === id
                    ? 'border-[#006EFE] bg-blue-50/60 dark:bg-[#006EFE]/20 text-neutral-900 dark:text-[#EDEDED]'
                    : 'border-neutral-200 dark:border-[#262626] dark:bg-[#141414] hover:border-neutral-300 dark:hover:border-[#333333] text-neutral-700 dark:text-[#9CA3AF]'
                }`}
              >
                <Icon className="w-4 h-4 text-[#006EFE]" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handleSimulatePay}
            className="w-full bg-[#006EFE] hover:bg-[#0057CC] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition flex items-center justify-center gap-2 min-h-[44px] shadow-md cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" />
            {processing ? 'Verifying Payment...' : `Pay ${formatINR(amountInPaise / 100)}`}
          </button>

          <p className="text-[11px] text-center text-neutral-500 dark:text-[#9CA3AF]">
            Simulated sandbox test mode — no real payments, bank logins, or card charges are processed. Order ID: {orderId}
          </p>
        </div>
      </div>
    </div>
  );
}
