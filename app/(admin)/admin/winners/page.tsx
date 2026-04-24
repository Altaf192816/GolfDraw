import { getAllWinners } from "@/actions/winners";
import WinnersTable from "@/components/admin/WinnersTable";

export default async function AdminWinnersPage() {
  const { winners } = await getAllWinners();
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Winner verification</h1>
        <p className="text-slate-500 text-sm mt-1">
          Review proof uploads and manage payouts
        </p>
      </div>
      <WinnersTable winners={winners} />
    </div>
  );
}
