import { getAllUsers } from "@/actions/admin";
import UsersTable from "@/components/admin/UsersTable";

export default async function AdminUsersPage() {
  const { users } = await getAllUsers();
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">User management</h1>
        <p className="text-slate-500 text-sm mt-1">
          View and manage all registered users
        </p>
      </div>
      <UsersTable users={users} />
    </div>
  );
}
