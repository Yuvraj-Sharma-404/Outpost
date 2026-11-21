import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageReady } from "@/components/PageTransition";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center min-h-[70vh]">
      <PageReady route="404" />
      <h1 className="text-4xl font-bold tracking-tight">404</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        This page could not be found.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
