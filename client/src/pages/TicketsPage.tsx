import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { SortingState } from "@tanstack/react-table";
import { TicketFilters, ALL } from "@/components/TicketFilters";
import { TicketsTable } from "@/components/TicketsTable";
import { TicketPagination } from "@/components/TicketPagination";
import type { Ticket } from "@/lib/types";

const API = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 10;

type TicketsResponse = {
  data: Ticket[];
  total: number;
  page: number;
  pageSize: number;
};

export default function TicketsPage() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 1 whenever filters or search change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, categoryFilter]);

  const sortBy = sorting[0]?.id ?? "createdAt";
  const sortOrder = sorting[0]?.desc === false ? "asc" : "desc";
  const { data, isPending, isError } = useQuery({
    queryKey: [
      "tickets",
      sortBy,
      sortOrder,
      statusFilter,
      categoryFilter,
      search,
      page,
    ],
    queryFn: () =>
      axios
        .get<TicketsResponse>(`${API}/api/tickets`, {
          withCredentials: true,
          params: {
            sortBy,
            sortOrder,
            page,
            pageSize: PAGE_SIZE,
            ...(statusFilter !== ALL ? { status: statusFilter } : {}),
            ...(categoryFilter !== ALL ? { category: categoryFilter } : {}),
            ...(search ? { search } : {}),
          },
        })
        .then((r) => r.data),
  });

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Tickets</h1>

      <TicketFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        category={categoryFilter}
        onCategoryChange={setCategoryFilter}
      />

      {isError && (
        <p className="text-sm text-destructive mb-4">Failed to load tickets</p>
      )}

      <TicketsTable
        tickets={data?.data}
        isPending={isPending}
        sorting={sorting}
        onSortingChange={setSorting}
      />

      <TicketPagination
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />
    </div>
  );
}
