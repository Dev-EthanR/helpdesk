import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TicketStatus } from "@helpdesk/core";

const ALL = "all";

interface TicketStatusFilterProps {
  value: string;
  onChange: (v: string) => void;
}

export function TicketStatusFilter({ value, onChange }: TicketStatusFilterProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger className="w-36">
        <SelectValue>
          {(v: string) => (v === ALL ? "All statuses" : v)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All statuses</SelectItem>
        {Object.values(TicketStatus).map((s) => (
          <SelectItem key={s} value={s}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
