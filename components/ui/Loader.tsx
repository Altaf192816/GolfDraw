import { cn } from "@/lib/utils/cn";

interface Props {
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
  text?: string;
  className?: string;
}

const sizeMap = {
  sm: "w-4 h-4 border-2",
  md: "w-8 h-8 border-2",
  lg: "w-12 h-12 border-[3px]",
};

export default function Loader({
  size = "md",
  fullScreen = false,
  text,
  className,
}: Props) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={cn(
          "rounded-full border-slate-700 border-t-emerald-500 animate-spin",
          sizeMap[size],
          className,
        )}
      />
      {text && <p className="text-slate-400 text-sm animate-pulse">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-full py-8">
      {spinner}
    </div>
  );
}
