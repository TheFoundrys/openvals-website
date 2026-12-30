import { CardsSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <CardsSkeleton
      title="OpenVals Research & Blog."
      subtitle="Deep-tech insights into AI reliability, prompt injection defense, and model validation."
      pictures
    />
  );
}
