import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="flex items-center justify-center py-24 px-4 pt-16 bg-slate-950 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-1.5 rounded-full mb-6">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          Golf · Prizes · Charity
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Play golf. <span className="text-emerald-400">Win prizes.</span>
          <br />
          Change lives.
        </h1>

        <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Enter your Stableford scores each month for a chance to win from the
          prize pool — while a portion of every subscription goes directly to
          your chosen charity.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
            >
              Start playing — from ₹999/mo
            </Button>
          </Link>
          <Link href="#how-it-works">
            <Button
              size="lg"
              variant="secondary"
              className="px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
            >
              See how it works
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-20 pt-10 border-t border-slate-800">
          <div>
            <div className="text-3xl font-bold text-emerald-400">₹40K+</div>
            <div className="text-sm text-slate-500 mt-1">Monthly jackpot</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-emerald-400">6</div>
            <div className="text-sm text-slate-500 mt-1">Partner charities</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-emerald-400">10%+</div>
            <div className="text-sm text-slate-500 mt-1">Goes to charity</div>
          </div>
        </div>
      </div>
    </section>
  );
}
