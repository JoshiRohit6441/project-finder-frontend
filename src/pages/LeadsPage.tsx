import { useNavigate, useSearchParams } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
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
  const needsContact = params.get("needsContact") === "true";
  const { data, loading, error, reload } = useAsync(
    () => listLeads({ page: 1, limit: 100, campaignId, needsContact: needsContact || undefined }),
    [campaignId, needsContact]
  );
  useLiveEvents(["leads"], () => reload(true));

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Verified businesses only — search, filter, and page through the table."
        action={
          <Button
            variant={needsContact ? "primary" : "secondary"}
            onClick={() => {
              const next = new URLSearchParams(params);
              if (needsContact) next.delete("needsContact");
              else next.set("needsContact", "true");
              navigate(`/leads?${next.toString()}`);
            }}
          >
            {needsContact ? "Showing need a call" : "Need a call"}
          </Button>
        }
      />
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
              key: "rating",
              header: "Rating",
              value: (row) => row.rating,
              render: (row) => `${row.rating} (${row.reviewCount})`,
            },
            { key: "email", header: "Email", value: (row) => row.email || "", render: (row) => row.email || "—" },
            { key: "phone", header: "Phone", value: (row) => row.phone || "", render: (row) => row.phone || "—" },
            {
              key: "contact",
              header: "Contact",
              render: (row) =>
                row.needsContact ? (
                  <Badge value="need a call" />
                ) : row.preferredChannel === "both" ? (
                  "Email + WA"
                ) : (
                  row.preferredChannel || "—"
                ),
            },
            {
              key: "approach",
              header: "Approach",
              value: (row) => row.pitch?.label || row.pitch?.service || "",
              render: (row) =>
                row.pitch?.service || row.approachServices?.[0]?.service ? (
                  <Badge value={projectLabel(row.pitch?.service || row.approachServices?.[0]?.service)} />
                ) : (
                  "—"
                ),
            },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            { key: "score", header: "Score", value: (row) => row.leadScore, render: (row) => row.leadScore },
          ]}
        />
      ) : null}
    </div>
  );
}
