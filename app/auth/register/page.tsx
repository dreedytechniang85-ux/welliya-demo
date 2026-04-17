import { Suspense } from "react";
import RegisterPageClient from "./RegisterPageClient";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-sm text-slate-600">Chargement...</div>
        </div>
      }
    >
      <RegisterPageClient />
    </Suspense>
  );
}
