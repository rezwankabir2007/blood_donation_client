import { AuthForm } from "@/components/auth-form";

export const metadata = {
  title: "Sign in | Lifeline",
};

export default function LoginPage() {
  return (
    <main
      id="main-content"
      className="mx-auto grid min-h-[70vh] w-full max-w-7xl place-items-center px-5 py-14 sm:px-8"
    >
      <AuthForm />
    </main>
  );
}
