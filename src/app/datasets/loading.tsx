import { ListSkeleton } from "@/components/PageSkeleton";

export default function Loading() {
  return (
    <ListSkeleton
      title="Datasets"
      subtitle="The benchmarks, traces and test environments behind OpenVals scores."
      columns={2}
    />
  );
}
