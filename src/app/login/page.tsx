import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  if (getServerSession()) redirect("/dashboard");
  return <AuthForm mode="login" />;
}
