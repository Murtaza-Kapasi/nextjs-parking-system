"use client";
import { useAppSelector } from "@/app/store/hooks";
import { LoaderCircle } from 'lucide-react';

export default function LoadingOverlay() {
  const loading = useAppSelector((state) => state.ui.loading);

  if (!loading) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.8)] bg-opacity-10 flex items-center justify-center z-50">
      <div className="animate-spin [animation-duration:2s]">
        <LoaderCircle color="#2c19b8" size={64} />  
      </div>
    </div>
  );
}
