import Loader from "@/components/ui/Loader";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center">
      <Loader fullScreen />
    </div>
  );
}
