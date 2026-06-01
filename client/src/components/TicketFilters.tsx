import { TicketSearch } from "@/components/TicketSearch";
import { TicketStatusFilter } from "@/components/TicketStatusFilter";
import { TicketCategoryFilter } from "@/components/TicketCategoryFilter";

export const ALL = "all";

interface TicketFiltersProps {
  searchInput: string;
  onSearchChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  category: string;
  onCategoryChange: (v: string) => void;
}

export function TicketFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  category,
  onCategoryChange,
}: TicketFiltersProps) {
  return (
    <div className="flex gap-3 mb-4 items-center">
      <TicketSearch value={searchInput} onChange={onSearchChange} />
      <TicketStatusFilter value={status} onChange={onStatusChange} />
      <TicketCategoryFilter value={category} onChange={onCategoryChange} />
    </div>
  );
}
