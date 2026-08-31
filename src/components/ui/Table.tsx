import { ThemeProvider } from "@mui/material/styles";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { muiTheme } from "../../theme/muiTheme";

type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  value?: (row: T) => string | number;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  embedded?: boolean;
  pageSize?: number;
};

export function Table<T>({ columns, rows, rowKey, onRowClick, embedded, pageSize }: Props<T>) {
  const gridColumns: GridColDef[] = columns.map((column) => {
    const action = !column.header;
    return {
      field: column.key,
      headerName: column.header,
      flex: action ? 0 : 1,
      minWidth: action ? 128 : 148,
      width: action ? 148 : undefined,
      sortable: !action,
      filterable: !action,
      disableColumnMenu: action,
      renderCell: (params) => column.render(params.row as T),
      valueGetter: (_value, row) => {
        if (column.value) return column.value(row as T);
        const raw = (row as Record<string, unknown>)[column.key];
        return raw === undefined || raw === null ? "" : String(raw);
      },
    };
  });

  return (
    <div className={cn(embedded ? "-mx-5 -mb-5" : "overflow-hidden rounded-2xl border border-sand-200/90 bg-white shadow-[0_1px_2px_rgba(23,27,34,0.04)]")}>
      <ThemeProvider theme={muiTheme}>
        <DataGrid
          rows={rows}
          columns={gridColumns}
          getRowId={(row) => rowKey(row as T)}
          autoHeight
          showToolbar
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: pageSize || (embedded ? 5 : 10), page: 0 } },
          }}
          disableRowSelectionOnClick
          label="Records"
          onRowClick={
            onRowClick
              ? (params, event) => {
                  if ((event.target as HTMLElement).closest("button, a")) return;
                  onRowClick(params.row as T);
                }
              : undefined
          }
          sx={{
            border: 0,
            color: "#171b22",
            fontFamily: "Outfit, system-ui, sans-serif",
            "& .MuiDataGrid-toolbar": {
              padding: "10px 12px",
              gap: "8px",
              borderBottom: "1px solid #efe8db",
              backgroundColor: "#fbf8f2",
            },
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#f7f4ee",
              borderBottom: "1px solid #e2d6c2",
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "rgba(52, 59, 72, 0.7)",
            },
            "& .MuiDataGrid-cell": {
              borderBottom: "1px solid #efe8db",
              display: "flex",
              alignItems: "center",
              py: 1,
            },
            "& .MuiDataGrid-row": {
              cursor: onRowClick ? "pointer" : "default",
            },
            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#f7f4ee",
            },
            "& .MuiDataGrid-footerContainer": {
              borderTop: "1px solid #e2d6c2",
              backgroundColor: "#fbf8f2",
            },
          }}
        />
      </ThemeProvider>
    </div>
  );
}
