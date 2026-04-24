import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-bold text-emerald-500/20 leading-none mb-4">
          404
        </div>
        <div className="text-5xl mb-6">⛳</div>
        <h1 className="text-2xl font-bold text-white mb-3">Page not found</h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          Looks like this shot went out of bounds. The page you're looking for
          doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-8">
              Back to home
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="secondary" className="w-full sm:w-auto  px-8">
              Go to dashboard
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
