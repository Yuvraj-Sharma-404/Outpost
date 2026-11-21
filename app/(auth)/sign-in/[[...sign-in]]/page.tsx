import { SignIn } from "@clerk/nextjs";
import { PageReady } from "@/components/PageTransition";

export default function SignInPage() {
  return (
    <>
      <PageReady route="/sign-in" />
      <SignIn />
    </>
  );
}
