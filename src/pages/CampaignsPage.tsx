import { useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { Table } from "../components/ui/Table";
import { useAsync } from "../hooks/useAsync";
import { projectLabel } from "../constants";
import { listCampaigns } from "../services/api";
import type { Campaign } from "../types";

export function CampaignsPage() {
  const navigate = useNavigate();
  const { data, loading, error } = useAsync(() => listCampaigns({ page: 1, limit: 100 }), []);

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Target countries, quotas, and discovery filters."
        action={<Button onClick={() => navigate("/campaigns/new")}>New campaign</Button>}
      />
      {loading ? <Spinner /> : null}
      {error ? <p className="text-red-700">{error}</p> : null}
      {data && !data.items.length ? (
        <EmptyState
          title="No campaigns"
          description="Create a request with country quotas to generate scrape jobs."
          action={<Button onClick={() => navigate("/campaigns/new")}>Create campaign</Button>}
        />
      ) : null}
      {data?.items.length ? (
        <Table
          rows={data.items}
          rowKey={(row) => row._id}
          onRowClick={(row) => navigate(`/campaigns/${row._id}`)}
          columns={[
            { key: "name", header: "Name", value: (row: Campaign) => row.name, render: (row) => row.name },
            {
              key: "project",
              header: "Project",
              value: (row) => row.project || "",
              render: (row) => <Badge value={projectLabel(row.project)} />,
            },
            { key: "status", header: "Status", value: (row) => row.status, render: (row) => <Badge value={row.status} /> },
            {
              key: "countries",
              header: "Countries",
              value: (row) => row.countries.map((item) => `${item.countryCode} ${item.targetCount}`).join(", "),
              render: (row) => row.countries.map((item) => `${item.countryCode} ${item.targetCount}`).join(", "),
            },
            { key: "found", header: "Found", value: (row) => row.stats.discovered, render: (row) => row.stats.discovered },
            { key: "qualified", header: "Qualified", value: (row) => row.stats.qualified, render: (row) => row.stats.qualified },
          ]}
        />
      ) : null}
    </div>
  );
}
