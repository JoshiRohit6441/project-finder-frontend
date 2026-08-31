import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { ProgressBar } from "../components/ui/ProgressBar";
import { Spinner } from "../components/ui/Spinner";
import { Table } from "../components/ui/Table";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { cancelJob, listJobs, retryJob } from "../services/api";
import type { ScrapeJob } from "../types";

export function JobsPage() {
  const { data, loading, error, reload } = useAsync(() => listJobs({ page: 1, limit: 100 }), []);
  useLiveEvents(["jobs"], () => reload(true));

  async function onCancel(id: string) {
    await cancelJob(id);
    reload();
  }

  async function onRetry(id: string) {
    await retryJob(id);
    reload();
  }

  return (
    <div>
      <PageHeader title="Jobs" description="Queue progress, retries, and country-level discovery." />
      {loading ? <Spinner /> : null}
      {error ? <p className="text-red-700">{error}</p> : null}
      {data && !data.items.length ? <EmptyState title="No jobs" description="Jobs appear after a campaign is created." /> : null}
      {data?.items.length ? (
        <Table
          rows={data.items}
          rowKey={(row) => row._id}
          columns={[
            { key: "country", header: "Country", value: (row: ScrapeJob) => row.country, render: (row) => row.country },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            {
              key: "progress",
              header: "Progress",
              value: (row) => row.progress,
              render: (row) => (
                <div className="min-w-32 space-y-1">
                  <ProgressBar value={row.progress} />
                  <p className="text-xs">
                    {row.discoveredCount}/{row.targetCount}
                  </p>
                </div>
              ),
            },
            { key: "qualified", header: "Qualified", value: (row) => row.qualifiedCount, render: (row) => row.qualifiedCount },
            { key: "dupes", header: "Duplicates", value: (row) => row.duplicateCount, render: (row) => row.duplicateCount },
            { key: "error", header: "Error", value: (row) => row.error || "", render: (row) => row.error || "—" },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <div className="flex gap-2">
                  {["queued", "running", "paused"].includes(row.status) ? (
                    <Button size="sm" variant="danger" onClick={() => onCancel(row._id)}>
                      Cancel
                    </Button>
                  ) : null}
                  {["failed", "cancelled"].includes(row.status) ? (
                    <Button size="sm" variant="secondary" onClick={() => onRetry(row._id)}>
                      Retry
                    </Button>
                  ) : null}
                </div>
              ),
            },
          ]}
        />
      ) : null}
    </div>
  );
}
