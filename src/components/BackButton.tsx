"use client";

import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  const router = useRouter();

  return (
    <Button variant="link" onClick={() => router.back()} className="p-0 cursor-pointer inline-flex gap-2 items-center mb-5">
        <ArrowLeft />
        Back
    </Button>
  );
}
