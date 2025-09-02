import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import SignupForm from "@/components/signUpForm";
// import { signupAction } from "@/app/actions/signup";

export default async function SignupPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  // Pass the server action down so the client can call it (runs on server)
  return <SignupForm />;
}
