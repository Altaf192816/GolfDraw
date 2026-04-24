import { getDraws } from "@/actions/draw";
import DrawManager from "@/components/admin/DrawManager";

export default async function AdminDrawsPage() {
  const { draws } = await getDraws();

  return (
    <div className="p-6">
      <DrawManager draws={draws} />
    </div>
  );
}
