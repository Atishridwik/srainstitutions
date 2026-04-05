"use client";

import { useState, useEffect } from "react";
import { Menu, X, LogOut, User } from "lucide-react";
import { useAuthClient } from "./use-auth-client";
import { authClient } from "@/lib/auth-client";
import AuthModal from "./auth-modal";

const NAV_LINKS = [
  { label: "Home", href: "home" },
  { label: "About", href: "about" },
  { label: "Programs", href: "programs" },
  { label: "Facilities", href: "facilities" },
  { label: "Gallery", href: "gallery" },
  { label: "Testimonials", href: "testimonials" },
  { label: "Contact", href: "contact" },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function SchoolHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [modal, setModal] = useState<"signin" | "signup" | null>(null);
  const { session, isLoading, refreshSession } = useAuthClient();

  const handleSignOut = async () => {
    await authClient.signOut();
    await refreshSession();
  };

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/96 backdrop-blur-md shadow-soft" : "bg-white/80 backdrop-blur-sm"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">

            {/* Logo */}
            <button onClick={() => scrollTo("home")} className="nav-logo flex items-center gap-2">
              <img src="/WhatsApp Image 2026-03-31 at 9.49.41 PM.jpeg" alt="SRA Little Buds Academy" className="h-12 w-auto" />
            </button>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {NAV_LINKS.map(link => (
                <button key={link.href} onClick={() => scrollTo(link.href)}
                  className="px-3.5 py-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 rounded-full hover:bg-orange-50 transition-all duration-200">
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">

              {!isLoading && (
                session ? (
                  /* Signed-in: avatar + name + sign out */
                  <div className="hidden sm:flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-full px-3 py-1.5">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center text-white text-xs font-black">
                        {session.user?.name?.[0]?.toUpperCase() || <User className="w-3 h-3" />}
                      </div>
                      <span className="text-xs font-bold text-gray-700 max-w-[80px] truncate">
                        {session.user?.name?.split(" ")[0]}
                      </span>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Sign out">
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  /* Not signed in: Sign In + Sign Up */
                  <div className="hidden sm:flex items-center gap-2">
                    <button onClick={() => setModal("signin")}
                      className="px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-full hover:border-orange-400 hover:text-orange-500 transition-all">
                      Login
                    </button>
                    <button onClick={() => setModal("signup")}
                      className="px-4 py-2 text-sm font-semibold text-white rounded-full hover:scale-105 transition-transform"
                      style={{ background: "linear-gradient(135deg, #c2410c, #f97316)" }}>
                      Sign Up
                    </button>
                  </div>
                )
              )}

              {/* Mobile hamburger */}
              <button className="lg:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
                onClick={() => setOpen(!open)} aria-label="Toggle menu">
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-1 shadow-soft">
            {NAV_LINKS.map(link => (
              <button key={link.href} onClick={() => { scrollTo(link.href); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 font-semibold text-gray-700 hover:text-gray-900 rounded-xl hover:bg-gray-50 transition-colors">
                {link.label}
              </button>
            ))}
            {!isLoading && !session && (
              <div className="flex gap-2 mt-2">
                <button onClick={() => { setModal("signin"); setOpen(false); }}
                  className="flex-1 py-2.5 text-sm font-semibold text-center text-gray-700 border border-gray-200 rounded-full hover:border-orange-400 transition-all">
                  Login
                </button>
                <button onClick={() => { setModal("signup"); setOpen(false); }}
                  className="flex-1 py-2.5 text-sm font-semibold text-center text-white rounded-full"
                  style={{ background: "linear-gradient(135deg, #c2410c, #f97316)" }}>
                  Sign Up
                </button>
              </div>
            )}
            {!isLoading && session && (
              <button onClick={handleSignOut}
                className="flex items-center justify-center gap-2 mt-2 py-2.5 text-sm font-semibold text-red-500 border border-red-200 rounded-full hover:bg-red-50 transition-all">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            )}
          </div>
        )}
      </header>

      {/* Auth modal overlay */}
      {modal && (
        <AuthModal
          defaultTab={modal}
          onClose={async () => {
            setModal(null);
            await refreshSession();
          }}
        />
      )}
    </>
  );
}
