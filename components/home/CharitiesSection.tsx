import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Charity } from "@/types";

interface Props {
  charities: Pick<
    Charity,
    "id" | "name" | "description" | "image_url" | "featured"
  >[];
}

export default function CharitiesSection({ charities }: Props) {
  return (
    <section id="charities" className="py-24 px-4 bg-slate-900">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            Charities we support
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            At least 10% of every subscription goes directly to your chosen
            charity. You choose who benefits.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {charities.map((charity) => (
            <div
              key={charity.id}
              className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-colors group"
            >
              <div className="h-36 bg-slate-700 relative overflow-hidden">
                {charity.image_url ? (
                  <Image
                    fill
                    loading="lazy"
                    src={charity.image_url}
                    alt={charity.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                    No image
                  </div>
                )}
                {charity.featured && (
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-emerald-500 text-white text-xs">
                      Featured
                    </Badge>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white mb-1">
                  {charity.name}
                </h3>
                <p className="text-slate-400 text-sm line-clamp-2">
                  {charity.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/signup">
            <Button variant="secondary">Sign up to choose your charity</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
