"use client";

import Link from "next/link";
import { Button } from "@sra/ui/components/button";
import { ModeToggle } from "./mode-toggle";
import { UserMenu } from "./user-menu";
import { useAuthClient } from "./use-auth-client";

export default function Header() {
  const { session, isLoading } = useAuthClient();

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl">
          SRA
        </Link>
        
        <div className="flex items-center gap-4">
          <ModeToggle />
          {isLoading ? (
            <div className="h-9 w-20 animate-pulse bg-muted rounded" />
          ) : session ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/signin">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
