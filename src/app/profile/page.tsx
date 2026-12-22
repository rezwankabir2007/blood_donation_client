import { ProtectedWorkspace } from "@/components/private-workspace";
import { ProfileEditor } from "@/components/profile-editor";

export const metadata = {
  title: "Your profile | Lifeline",
};

export default function ProfilePage() {
  return (
    <ProtectedWorkspace
      title="Your profile"
      description="Review your account information and manage your Lifeline details."
    >
      <ProfileEditor />
    </ProtectedWorkspace>
  );
}
