let razorpayLoaderPromise: Promise<boolean> | null = null;

/**
 * Dynamically loads the Razorpay Checkout script only when live mode is active,
 * avoiding unnecessary third-party payment scripts on initial page load.
 */
export function loadRazorpaySdk(): Promise<boolean> {
  if (typeof window !== 'undefined' && (window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }

  if (razorpayLoaderPromise) {
    return razorpayLoaderPromise;
  }

  razorpayLoaderPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayLoaderPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayLoaderPromise;
}
