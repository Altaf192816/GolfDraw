import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Charity } from "@/types";

interface Props {
  charity: Pick<
    Charity,
    "id" | "name" | "slug" | "description" | "image_url" | "featured"
  >;
}

export default function CharityCard({ charity }: Props) {
  return (
    <Link href={`/charities/${charity.slug}`}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all duration-200 group cursor-pointer h-full">
        {/* Image */}
        <div className="h-40 bg-slate-700 relative overflow-hidden">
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
              <Badge className="bg-emerald-500 text-white text-xs border-0">
                Featured
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-white mb-1 group-hover:text-emerald-400 transition-colors">
            {charity.name}
          </h3>
          <p className="text-slate-400 text-sm line-clamp-2 leading-relaxed">
            {charity.description}
          </p>
          <div className="mt-3 text-xs text-emerald-400 font-medium">
            Learn more →
          </div>
        </div>
      </div>
    </Link>
  );
}
