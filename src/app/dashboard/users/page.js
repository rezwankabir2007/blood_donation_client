import { ProtectedWorkspace } from "@/components/private-workspace";
import { UserTable } from "@/components/resource-table";

export const metadata = {
  title: "All users | Lifeline",
};

export default function AllUsersPage() {
  return (
    <ProtectedWorkspace
      title="All users"
      description="Review member accounts and their assigned platform roles."
      requiredRoles={["admin"]}
    >
      <UserTable />
    </ProtectedWorkspace>
  );
}
