import CharitiesTable from "@/components/admin/CharitiesTable";
import { supabaseAdmin } from "@/lib/supabase/admin";

export default async function AdminCharitiesPage() {
  const { data: charities } = await supabaseAdmin
    .from("charities")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">Charity management</h1>
        <p className="text-slate-500 text-sm mt-1">
          Add, edit and manage charity listings
        </p>
      </div>
      <CharitiesTable charities={charities ?? []} />
    </div>
  );
}
