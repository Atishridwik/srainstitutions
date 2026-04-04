// Module-level singleton so it persists across API route calls in the same process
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
