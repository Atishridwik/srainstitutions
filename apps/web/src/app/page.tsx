"use client";

import { Button } from "@sra/ui/components/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Welcome to SRA
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Your modern authentication platform built with Convex and Better Auth
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/auth/signup" className="w-full sm:w-auto">
            <Button size="lg" className="w-full">
              Get Started
            </Button>
          </Link>
          <Link href="/auth/signin" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full">
              Sign In
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <div className="p-6 rounded-lg border bg-card">
            <h3 className="font-semibold text-lg mb-2">Secure Authentication</h3>
            <p className="text-sm text-muted-foreground">
              Built with Better Auth for robust security and user management
            </p>
          </div>
          <div className="p-6 rounded-lg border bg-card">
            <h3 className="font-semibold text-lg mb-2">Real-time Backend</h3>
            <p className="text-sm text-muted-foreground">
              Powered by Convex for instant data synchronization
            </p>
          </div>
          <div className="p-6 rounded-lg border bg-card">
            <h3 className="font-semibold text-lg mb-2">Modern Stack</h3>
            <p className="text-sm text-muted-foreground">
              Next.js 15, TypeScript, and Tailwind CSS for the best DX
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
