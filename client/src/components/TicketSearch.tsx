import { Input } from "@/components/ui/input";

interface TicketSearchProps {
  value: string;
  onChange: (v: string) => void;
}

export function TicketSearch({ value, onChange }: TicketSearchProps) {
  return (
    <Input
      placeholder="Search subject, email, name…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-64"
    />
  );
}
