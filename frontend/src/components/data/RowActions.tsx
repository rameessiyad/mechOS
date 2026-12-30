import { MoreHorizontal, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export interface RowAction {
  label: string;
  icon: LucideIcon;
  to?: string;
  onSelect?: () => void;
  destructive?: boolean;
  hidden?: boolean;
}

export function RowActions({ label, actions }: { label: string; actions: RowAction[] }) {
  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" className="border border-transparent group-hover/row:border-input data-[state=open]:border-input data-[state=open]:bg-accent data-[state=open]:text-highlight" aria-label={`Actions for ${label}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {actions.filter((action) => !action.hidden).map(({ label: text, icon: Icon, to, onSelect, destructive }) =>
            to ? (
              <DropdownMenuItem key={text} asChild>
                <Link to={to}><Icon /> {text}</Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={text} variant={destructive ? 'destructive' : 'default'} onSelect={onSelect}>
                <Icon /> {text}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
