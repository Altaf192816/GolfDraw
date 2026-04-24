"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "../ui/button";

interface Props {
  fullName: string | null;
  email: string | null;
  signOutAction: () => Promise<void>;
}

export default function DashboardNav({
  fullName,
  email,
  signOutAction,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/draws", label: "Draw results" },
    { href: "/charities", label: "Charities" },
  ];

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <nav className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="text-lg font-bold text-emerald-400">
          GolfDraw
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <form action={signOutAction}>
            <Button
              type="submit"
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Sign out
            </Button>
          </form>
        </div>
        {/* Hamburger — mobile only */}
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
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 border-t border-slate-800",
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <div className="flex flex-col px-4 py-4 bg-slate-950 gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-sm text-slate-400 hover:text-white transition-colors py-2.5 border-b border-slate-800"
            >
              {link.label}
            </Link>
          ))}

          {/* Sign out */}
          <form action={signOutAction} className="mt-2">
            <Button
              type="submit"
              className="w-full text-left text-sm text-red-400 hover:text-red-300 transition-colors py-2"
            >
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
