import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  if (getServerSession()) redirect("/dashboard");
  return <AuthForm mode="signup" />;
}
