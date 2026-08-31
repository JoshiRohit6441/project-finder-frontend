import { useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Table } from "../components/ui/Table";
import { useAsync, useLiveEvents } from "../hooks/useAsync";
import { projectLabel } from "../constants";
import { listLeads } from "../services/api";
import type { Lead } from "../types";

export function LeadsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const campaignId = params.get("campaignId") || undefined;
  const { data, loading, error, reload } = useAsync(() => listLeads({ page: 1, limit: 100, campaignId }), [campaignId]);
  useLiveEvents(["leads"], () => reload(true));

  return (
    <div>
      <PageHeader title="Leads" description="Verified businesses only — search, filter, and page through the table." />
      {loading ? <Spinner /> : null}
      {error ? <p className="text-red-700">{error}</p> : null}
      {data && !data.items.length ? (
        <EmptyState title="No leads" description="Leads appear after scrape, verify, and a recommended approach are ready." />
      ) : null}
      {data?.items.length ? (
        <Table
          rows={data.items}
          rowKey={(row) => row._id}
          onRowClick={(row) => navigate(`/leads/${row._id}`)}
          columns={[
            { key: "name", header: "Business", value: (row: Lead) => row.businessName, render: (row) => row.businessName },
            { key: "country", header: "Country", value: (row) => row.country, render: (row) => row.country },
            { key: "category", header: "Category", value: (row) => row.category, render: (row) => row.category },
            {
              key: "project",
              header: "Project",
              value: (row) => row.project || "",
              render: (row) => <Badge value={projectLabel(row.project)} />,
            },
            {
              key: "rating",
              header: "Rating",
              value: (row) => row.rating,
              render: (row) => `${row.rating} (${row.reviewCount})`,
            },
            { key: "email", header: "Email", value: (row) => row.email || "", render: (row) => row.email || "—" },
            {
              key: "approach",
              header: "Approach",
              value: (row) => row.pitch?.label || row.pitch?.service || "",
              render: (row) =>
                row.pitch?.service || row.pitch?.label ? <Badge value={row.pitch.service || row.pitch.label} /> : "—",
            },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            { key: "score", header: "Score", value: (row) => row.leadScore, render: (row) => row.leadScore },
          ]}
        />
      ) : null}
    </div>
  );
}
