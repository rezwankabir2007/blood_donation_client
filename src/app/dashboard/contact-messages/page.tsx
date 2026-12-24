import { ContactMessages } from "@/components/contact-messages";
import { ProtectedWorkspace } from "@/components/private-workspace";

export const metadata = {
  title: "Contact messages | Lifeline",
};

export default function ContactMessagesPage() {
  return (
    <ProtectedWorkspace
      title="Contact messages"
      description="Review messages sent through the public Contact Us form."
      requiredRoles={["admin"]}
    >
      <ContactMessages />
    </ProtectedWorkspace>
  );
}
