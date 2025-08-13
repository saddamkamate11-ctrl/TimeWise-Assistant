
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomeRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading...</p>
      </div>
  );
}
