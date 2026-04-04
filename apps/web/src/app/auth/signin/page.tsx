"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function SignInPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: form.email,
        password: form.password,
      });
      if (error) { toast.error(error.message || "Failed to sign in"); setIsLoading(false); return; }
      toast.success("Welcome back! 🌸");
      router.push("/dashboard");
    } catch {
      toast.error("Something went wrong");
      setIsLoading(false);
    }
  };

  const inp = "w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent text-sm transition-all bg-gray-50";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #fdf8f0 0%, #fef3c7 40%, #fce7f3 100%)" }}>
      {/* Background blobs */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-yellow-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-pink-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src="/WhatsApp Image 2026-03-31 at 9.49.41 PM.jpeg" alt="SRA Little Buds Academy" className="h-20 w-auto mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-medium">Nurturing Young Minds 🌸</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <div className="flex-1 py-4 text-center text-sm font-black text-orange-500 border-b-2 border-orange-400">Sign In</div>
            <Link href="/auth/signup" className="flex-1 py-4 text-center text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Sign Up</Link>
          </div>

          <div className="p-8">
            <h2 className="text-xl font-black text-gray-900 mb-1">Welcome back! 👋</h2>
            <p className="text-sm text-gray-400 mb-6">Sign in to your account</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" required placeholder="your@email.com" value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className={inp} autoComplete="email" />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showPass ? "text" : "password"} required placeholder="Your password" value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className={`${inp} pr-10`} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button type="submit" disabled={isLoading}
                className="w-full py-3.5 text-sm font-black text-white rounded-full hover:scale-[1.02] transition-transform disabled:opacity-60 disabled:scale-100"
                style={{ background: "linear-gradient(135deg, #ea580c, #f97316)" }}>
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Don't have an account?{" "}
              <Link href="/auth/signup" className="text-orange-500 font-bold hover:underline">Sign up</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          © {new Date().getFullYear()} SRA Little Buds Academy
        </p>
      </div>
    </div>
  );
}
