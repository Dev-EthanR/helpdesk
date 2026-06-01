import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TicketCategory } from "@helpdesk/core";

const ALL = "all";

interface TicketCategoryFilterProps {
  value: string;
  onChange: (v: string) => void;
}

export function TicketCategoryFilter({ value, onChange }: TicketCategoryFilterProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger className="w-48">
        <SelectValue>
          {(v: string) => (v === ALL ? "All categories" : v.replace(/_/g, " "))}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All categories</SelectItem>
        {Object.values(TicketCategory).map((c) => (
          <SelectItem key={c} value={c}>
            {c.replace(/_/g, " ")}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
