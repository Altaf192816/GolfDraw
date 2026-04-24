import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CTASection() {
  return (
    <section className="py-24 px-4 bg-slate-950">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
          Ready to play for{" "}
          <span className="text-emerald-400">something bigger?</span>
        </h2>
        <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
          Join players who are winning prizes and making a difference — one
          round at a time.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-6 text-lg rounded-xl w-full sm:w-auto"
            >
              Get started for free
            </Button>
          </Link>
          <Link href="/login">
            <Button
              size="lg"
              variant="secondary"
              className="px-10 py-6 text-lg rounded-xl w-full sm:w-auto"
            >
              Sign in
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-10 border-t border-slate-800">
          <div>
            <div className="text-2xl font-bold text-white">₹999</div>
            <div className="text-sm text-slate-500 mt-1">Per month</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">Monthly</div>
            <div className="text-sm text-slate-500 mt-1">Prize draws</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">10%+</div>
            <div className="text-sm text-slate-500 mt-1">To charity</div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-slate-800 text-slate-600 text-sm">
          © {new Date().getFullYear()} GolfDraw. All rights reserved.
        </div>
      </div>
    </section>
  );
}
