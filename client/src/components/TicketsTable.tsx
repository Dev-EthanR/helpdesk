import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Link } from "react-router";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { Ticket } from "@/lib/types";
import type { Dispatch, SetStateAction } from "react";

const statusStyles: Record<string, string> = {
  open: "bg-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-500/20",
  closed: "bg-white/5 text-muted-foreground ring-1 ring-inset ring-white/10",
};

const statusDotStyles: Record<string, string> = {
  open: "bg-amber-500 dot-pulse",
  resolved: "bg-emerald-500",
  closed: "bg-muted-foreground",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status] ?? "bg-white/5 text-muted-foreground ring-1 ring-inset ring-white/10"}`}>
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${statusDotStyles[status] ?? "bg-muted-foreground"}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-white/5 text-muted-foreground ring-1 ring-inset ring-white/8">
    {children}
  </span>
);

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (sorted === "asc") return <ChevronUp className="h-3 w-3" />;
  if (sorted === "desc") return <ChevronDown className="h-3 w-3" />;
  return <ChevronsUpDown className="h-3 w-3 opacity-40" />;
}

const columns: ColumnDef<Ticket>[] = [
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ getValue, row }) => (
      <Link to={`/tickets/${row.original.id}`} className="link font-bold">
        {getValue<string>()}
      </Link>
    ),
  },
  { accessorKey: "fromEmail", header: "From" },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ getValue }) => (
      <Badge>{getValue<string>().replace(/_/g, " ")}</Badge>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => <StatusBadge status={getValue<string>()} />,
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ getValue }) => (
      <span className="text-muted-foreground">
        {new Date(getValue<string>()).toLocaleDateString()}
      </span>
    ),
  },
];

interface TicketsTableProps {
  tickets: Ticket[] | undefined;
  isPending: boolean;
  sorting: SortingState;
  onSortingChange: Dispatch<SetStateAction<SortingState>>;
}

export function TicketsTable({
  tickets,
  isPending,
  sorting,
  onSortingChange,
}: TicketsTableProps) {
  const table = useReactTable({
    data: tickets ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    state: { sorting },
    onSortingChange,
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                <button
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                  <SortIcon sorted={header.column.getIsSorted()} />
                </button>
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {isPending
          ? Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-48" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-36" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
              </TableRow>
            ))
          : table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
      </TableBody>
    </Table>
  );
}
