import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="grid min-h-[65vh] place-items-center px-5 text-center">
      <div>
        <p className="eyebrow">404 · Lost, not alone</p>
        <h1 className="section-title">This path doesn’t lead home.</h1>
        <p className="section-copy mx-auto max-w-lg">
          The page you were looking for may have moved, but a warm welcome is
          still waiting.
        </p>
        <Link href="/" className={`${buttonVariants({ size: "lg" })} mt-8`}>
          <ArrowLeft className="size-4" />
          Back to Atithi
        </Link>
      </div>
    </section>
  );
}
