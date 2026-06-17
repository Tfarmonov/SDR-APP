import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";

export default function Home() {
  const session = getServerSession();
  redirect(session ? "/dashboard" : "/login");
}
