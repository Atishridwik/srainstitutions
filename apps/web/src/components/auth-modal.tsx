"use client";

import { useState } from "react";
import { X, Eye, EyeOff, Lock, Mail, User, Phone, ArrowLeft, KeyRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type Tab = "signin" | "signup";
type Step = "form" | "otp" | "forgot-email" | "forgot-otp" | "new-password";

interface AuthModalProps {
  defaultTab?: Tab;
  onClose: () => void;
}

export default function AuthModal({ defaultTab = "signin", onClose }: AuthModalProps) {
  const [tab, setTab] = useState<Tab>(defaultTab);
  const [step, setStep] = useState<Step>("form");
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [signIn, setSignIn] = useState({ email: "", password: "" });
  const [signUp, setSignUp] = useState({ name: "", email: "", password: "", phone: "" });

  const inp = "w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent text-sm transition-all bg-gray-50";
  const inpNoIcon = "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent text-sm transition-all bg-gray-50";
  const otpInp = "w-full text-center text-3xl font-black tracking-[0.5em] py-4 rounded-xl border-2 border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300 bg-orange-50 text-orange-600";

  const sendOTP = async (email: string, type: string) => {
    const res = await fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, type }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to send OTP");
    setOtpToken(data.token); // store signed token
    return data;
  };

  const verifyOTP = async (email: string, code: string) => {
    const res = await fetch("/api/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp: code, token: otpToken }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Invalid OTP");
    return data;
  };

  // ── Login ──
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await sendOTP(signIn.email, "signin");
      setPendingEmail(signIn.email);
      setStep("otp");
      toast.success("OTP sent to your email!");
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  const handleSignInOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await verifyOTP(pendingEmail, otp);
      const { error } = await authClient.signIn.email({ email: signIn.email, password: signIn.password });
      if (error) { toast.error(error.message || "Login failed"); setIsLoading(false); return; }
      toast.success("Welcome back! 🌸");
      onClose();
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  // ── Sign Up ──
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signUp.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setIsLoading(true);
    try {
      await sendOTP(signUp.email, "signup");
      setPendingEmail(signUp.email);
      setStep("otp");
      toast.success("OTP sent to your email!");
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  const handleSignUpOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await verifyOTP(pendingEmail, otp);
      const { data, error } = await authClient.signUp.email({ email: signUp.email, password: signUp.password, name: signUp.name });
      if (error) { toast.error(error.message || "Sign up failed"); setIsLoading(false); return; }
      try {
        await fetch("/api/user/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: data?.user?.id, name: signUp.name, email: signUp.email, phone: signUp.phone }),
        });
      } catch {}
      toast.success("Account created! Welcome 🌸");
      onClose();
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  // ── Forgot Password ──
  const handleForgotEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await sendOTP(forgotEmail, "forgot");
      setPendingEmail(forgotEmail);
      setStep("forgot-otp");
      toast.success("OTP sent to your email!");
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  const handleForgotOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await verifyOTP(pendingEmail, otp);
      setStep("new-password");
      setOtp("");
    } catch (err: any) { toast.error(err.message); }
    setIsLoading(false);
  };

  const handleNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { toast.error("Passwords do not match"); return; }
    setIsLoading(true);
    try {
      const res = await fetch("/api/user/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");
      toast.success("Password updated successfully! Please login.");
      setStep("form");
      setNewPassword("");
      setConfirmPassword("");
      setForgotEmail("");
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password");
    }
    setIsLoading(false);
  };

  const resetAll = () => { setStep("form"); setOtp(""); setOtpToken(""); setPendingEmail(""); setForgotEmail(""); setNewPassword(""); setConfirmPassword(""); };
  const switchTab = (t: Tab) => { setTab(t); resetAll(); setIsLoading(false); setShowPass(false); };
  const showTabs = step === "form";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
        style={{ maxHeight: "90vh", overflowY: "auto" }}>

        <button onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
          <X className="w-4 h-4 text-gray-600" />
        </button>

        <div className="text-center pt-8 pb-4 px-8">
          <img src="/WhatsApp Image 2026-03-31 at 9.49.41 PM.jpeg" alt="SRA Little Buds Academy" className="h-16 w-auto mx-auto mb-2" />
          <p className="text-xs text-gray-400 font-medium">Nurturing Young Minds 🌸</p>
        </div>

        {showTabs && (
          <div className="flex border-b border-gray-100 mx-6">
            {(["signin", "signup"] as Tab[]).map(t => (
              <button key={t} onClick={() => switchTab(t)}
                className={`flex-1 py-3 text-sm font-black transition-all ${tab === t ? "text-orange-500 border-b-2 border-orange-400" : "text-gray-400 hover:text-gray-600"}`}>
                {t === "signin" ? "Login" : "Sign Up"}
              </button>
            ))}
          </div>
        )}

        <div className="p-8">

          {/* ── OTP (login/signup) ── */}
          {step === "otp" && (
            <>
              <button onClick={resetAll} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">📧</div>
                <h2 className="text-xl font-black text-gray-900 mb-1">Check your email</h2>
                <p className="text-sm text-gray-400">We sent a 6-digit OTP to<br /><span className="font-bold text-gray-700">{pendingEmail}</span></p>
              </div>
              <form onSubmit={tab === "signin" ? handleSignInOTP : handleSignUpOTP} className="space-y-4">
                <input type="text" inputMode="numeric" maxLength={6} required placeholder="000000" value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} className={otpInp} autoFocus />
                <button type="submit" disabled={isLoading || otp.length !== 6}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Verifying..." : "Verify OTP"}
                </button>
              </form>
              <p className="text-center text-xs text-gray-400 mt-4">
                Didn't receive it?{" "}
                <button onClick={async () => { try { await sendOTP(pendingEmail, tab); toast.success("New OTP sent!"); setOtp(""); } catch { toast.error("Failed to resend"); } }}
                  className="text-orange-500 font-bold hover:underline">Resend OTP</button>
              </p>
            </>
          )}

          {/* ── Forgot: enter email ── */}
          {step === "forgot-email" && (
            <>
              <button onClick={resetAll} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </button>
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">🔑</div>
                <h2 className="text-xl font-black text-gray-900 mb-1">Forgot Password?</h2>
                <p className="text-sm text-gray-400">Enter your email and we'll send you an OTP to reset your password.</p>
              </div>
              <form onSubmit={handleForgotEmailSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" required placeholder="your@email.com" value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)} className={inp} autoFocus />
                </div>
                <button type="submit" disabled={isLoading}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            </>
          )}

          {/* ── Forgot: verify OTP ── */}
          {step === "forgot-otp" && (
            <>
              <button onClick={() => setStep("forgot-email")} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">📧</div>
                <h2 className="text-xl font-black text-gray-900 mb-1">Verify your email</h2>
                <p className="text-sm text-gray-400">Enter the OTP sent to<br /><span className="font-bold text-gray-700">{pendingEmail}</span></p>
              </div>
              <form onSubmit={handleForgotOTP} className="space-y-4">
                <input type="text" inputMode="numeric" maxLength={6} required placeholder="000000" value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} className={otpInp} autoFocus />
                <button type="submit" disabled={isLoading || otp.length !== 6}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Verifying..." : "Verify OTP"}
                </button>
              </form>
              <p className="text-center text-xs text-gray-400 mt-4">
                Didn't receive it?{" "}
                <button onClick={async () => { try { await sendOTP(pendingEmail, "forgot"); toast.success("New OTP sent!"); setOtp(""); } catch { toast.error("Failed to resend"); } }}
                  className="text-orange-500 font-bold hover:underline">Resend OTP</button>
              </p>
            </>
          )}

          {/* ── Forgot: new password ── */}
          {step === "new-password" && (
            <>
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">🔒</div>
                <h2 className="text-xl font-black text-gray-900 mb-1">Set New Password</h2>
                <p className="text-sm text-gray-400">Create a strong new password for<br /><span className="font-bold text-gray-700">{pendingEmail}</span></p>
              </div>
              <form onSubmit={handleNewPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">New Password *</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type={showNewPass ? "text" : "password"} required placeholder="Min. 6 characters" value={newPassword}
                      onChange={e => setNewPassword(e.target.value)} className={`${inp} pr-10`} autoFocus />
                    <button type="button" onClick={() => setShowNewPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Confirm Password *</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type={showConfirmPass ? "text" : "password"} required placeholder="Re-enter password" value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)} className={`${inp} pr-10`} />
                    <button type="button" onClick={() => setShowConfirmPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword && (
                    <p className={`text-xs font-semibold mt-1 ${newPassword === confirmPassword ? "text-green-500" : "text-red-500"}`}>
                      {newPassword === confirmPassword ? "✓ Passwords match" : "✗ Passwords do not match"}
                    </p>
                  )}
                </div>
                <button type="submit" disabled={isLoading || newPassword !== confirmPassword || newPassword.length < 6}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </>
          )}

          {/* ── Login Form ── */}
          {step === "form" && tab === "signin" && (
            <>
              <h2 className="text-xl font-black text-gray-900 mb-1">Welcome back! 👋</h2>
              <p className="text-sm text-gray-400 mb-6">Login to your account</p>
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" required placeholder="your@email.com" value={signIn.email}
                    onChange={e => setSignIn(f => ({ ...f, email: e.target.value }))} className={inp} autoComplete="email" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type={showPass ? "text" : "password"} required placeholder="Your password" value={signIn.password}
                    onChange={e => setSignIn(f => ({ ...f, password: e.target.value }))} className={`${inp} pr-10`} autoComplete="current-password" />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex justify-end -mt-1">
                  <button type="button" onClick={() => setStep("forgot-email")}
                    className="text-xs font-semibold text-orange-500 hover:underline">
                    Forgot Password?
                  </button>
                </div>
                <button type="submit" disabled={isLoading}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Sending OTP..." : "Login"}
                </button>
              </form>
              <p className="text-center text-xs text-gray-400 mt-5">
                Don't have an account?{" "}
                <button onClick={() => switchTab("signup")} className="text-orange-500 font-bold hover:underline">Sign up</button>
              </p>
            </>
          )}

          {/* ── Sign Up Form ── */}
          {step === "form" && tab === "signup" && (
            <>
              <h2 className="text-xl font-black text-gray-900 mb-1">Create Account 🌱</h2>
              <p className="text-sm text-gray-400 mb-6">Join SRA Little Buds Academy</p>
              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" required placeholder="Your full name" value={signUp.name}
                    onChange={e => setSignUp(f => ({ ...f, name: e.target.value }))} className={inp} />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" required placeholder="your@email.com" value={signUp.email}
                    onChange={e => setSignUp(f => ({ ...f, email: e.target.value }))} className={inp} autoComplete="email" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type={showPass ? "text" : "password"} required placeholder="Password (min. 6 characters)" value={signUp.password}
                    onChange={e => setSignUp(f => ({ ...f, password: e.target.value }))} className={`${inp} pr-10`} autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="tel" placeholder="+91 98765 43210" value={signUp.phone}
                    onChange={e => setSignUp(f => ({ ...f, phone: e.target.value }))} className={inp} />
                </div>
                <button type="submit" disabled={isLoading}
                  className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                  style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                  {isLoading ? "Sending OTP..." : "Create Account"}
                </button>
              </form>
              <p className="text-center text-xs text-gray-400 mt-5">
                Already have an account?{" "}
                <button onClick={() => switchTab("signin")} className="text-orange-500 font-bold hover:underline">Login</button>
              </p>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
