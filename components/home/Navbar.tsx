"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export default function Navbar({ user }: { user: User | null }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-emerald-400">
          GolfDraw
        </Link>
        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-3">
          {!user && (
            <>
              <Link
                href="#charities"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Charities
              </Link>
              <Link
                href="#how-it-works"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                How it works
              </Link>
            </>
          )}
          {user ? (
            <Link href="/dashboard">
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Dashboard
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button size="sm" variant="secondary">
                  Sign in
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Get started
                </Button>
              </Link>
            </div>
          )}
        </nav>
        {/* Hamburger button — mobile only */}
        <Button
          className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          <span
            className={cn(
              "block h-0.5 w-6 bg-slate-400 transition-all duration-300",
              menuOpen && "translate-y-2 rotate-45",
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-6 bg-slate-400 transition-all duration-300",
              menuOpen && "opacity-0",
            )}
          />
          <span
            className={cn(
              "block h-0.5 w-6 bg-slate-400 transition-all duration-300",
              menuOpen && "-translate-y-2 -rotate-45",
            )}
          />
        </Button>
      </div>
      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 border-t border-slate-800",
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <div className="flex flex-col gap-1 px-4 py-4 bg-slate-950">
          {!user && (
            <>
              <Link
                href="#charities"
                onClick={() => setMenuOpen(false)}
                className="text-sm text-slate-400 hover:text-white transition-colors py-2.5 border-b border-slate-800"
              >
                Charities
              </Link>
              <Link
                href="#how-it-works"
                onClick={() => setMenuOpen(false)}
                className="text-sm text-slate-400 hover:text-white transition-colors py-2.5 border-b border-slate-800"
              >
                How it works
              </Link>
            </>
          )}
          {user ? (
            <Link
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="mt-2"
            >
              <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white">
                Dashboard
              </Button>
            </Link>
          ) : (
            <div className="flex gap-2 mt-2 w-full">
              <Link
                className="flex-1"
                href="/login"
                onClick={() => setMenuOpen(false)}
              >
                <Button className="w-full" variant="secondary">
                  Sign in
                </Button>
              </Link>
              <Link
                className="flex-1"
                href="/signup"
                onClick={() => setMenuOpen(false)}
              >
                <Button className="bg-emerald-600 hover:bg-emerald-500 text-white w-full">
                  Get started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
