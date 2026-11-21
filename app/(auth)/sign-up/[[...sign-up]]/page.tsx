import { SignUp } from "@clerk/nextjs";
import { PageReady } from "@/components/PageTransition";

export default function SignUpPage() {
  return (
    <>
      <PageReady route="/sign-up" />
      <SignUp />
    </>
  );
}
