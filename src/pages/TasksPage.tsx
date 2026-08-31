import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Table } from "../components/ui/Table";
import { useAsync, useInterval } from "../hooks/useAsync";
import { listTasks } from "../services/api";
import type { ReviewTask } from "../types";

export function TasksPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => listTasks({ page: 1, limit: 100 }), []);
  useInterval(reload, 8000);

  return (
    <div>
      <PageHeader title="Human review" description="High-impact replies that need your notes before the next email goes out." />
      {loading ? <Spinner /> : null}
      {error ? <p className="text-red-700">{error}</p> : null}
      {data && !data.items.length ? (
        <EmptyState title="No review tasks" description="Pricing, objections, and low-confidence replies will appear here." />
      ) : null}
      {data?.items.length ? (
        <Table
          rows={data.items}
          rowKey={(row) => row._id}
          onRowClick={(row) => navigate(`/tasks/${row._id}`)}
          columns={[
            {
              key: "lead",
              header: "Lead",
              value: (row: ReviewTask) => row.lead?.businessName || "",
              render: (row) => row.lead?.businessName || "—",
            },
            { key: "title", header: "Task", value: (row) => row.title, render: (row) => row.title },
            {
              key: "class",
              header: "Class",
              value: (row) => row.classification || "review",
              render: (row) => <Badge value={row.classification || "review"} />,
            },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            { key: "conf", header: "Confidence", value: (row) => row.confidence, render: (row) => row.confidence },
          ]}
        />
      ) : null}
    </div>
  );
}
