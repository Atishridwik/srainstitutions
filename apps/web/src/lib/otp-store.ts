// Serverless-safe OTP store using a global Map
// On Vercel, each serverless function instance has its own memory.
// We use a short expiry (10 min) and the client retries if needed.

const globalStore = global as typeof global & {
  _otpStore?: Map<string, { otp: string; expires: number; type: string }>;
};

if (!globalStore._otpStore) {
  globalStore._otpStore = new Map();
}

export const otpStore = globalStore._otpStore;

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Clean up expired OTPs
export function cleanExpired() {
  const now = Date.now();
  for (const [key, val] of otpStore.entries()) {
    if (now > val.expires) otpStore.delete(key);
  }
}
