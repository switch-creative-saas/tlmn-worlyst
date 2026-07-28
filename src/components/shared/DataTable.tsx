import { useCallback, useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { GlassCard } from '@/components/glass';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  className?: string;
  pageSize?: number;
  paginationThreshold?: number;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No records found',
  className,
  pageSize = 25,
  paginationThreshold = 50,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const shouldPaginate = data.length > paginationThreshold;
  const pageCount = shouldPaginate ? Math.max(1, Math.ceil(data.length / pageSize)) : 1;
  const safePage = Math.min(page, pageCount);
  const visibleRows = useMemo(() => {
    if (!shouldPaginate) return data;
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, pageSize, safePage, shouldPaginate]);
  const visibleColumns = useMemo(() => columns, [columns]);
  const handlePrevious = useCallback(() => setPage((current) => Math.max(1, current - 1)), []);
  const handleNext = useCallback(() => setPage((current) => Math.min(pageCount, current + 1)), [pageCount]);

  return (
    <GlassCard padding="none" className={cn('w-full max-w-full overflow-hidden', className)}>
      <div className="w-full overflow-x-auto rounded-lg">
        <Table className="w-full min-w-[600px] table-auto">
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              {visibleColumns.map((col) => (
                <TableHead key={col.key} className={cn('max-w-[280px]', col.className)}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length} className="text-center py-8 text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    'transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-brand-primary/5'
                  )}
                  onClick={() => onRowClick?.(row)}
                >
                  {visibleColumns.map((col) => (
                    <TableCell key={col.key} className={cn('max-w-[280px]', col.className)}>
                      <div className="min-w-0 truncate">
                        {col.render
                          ? col.render(row)
                          : String((row as Record<string, unknown>)[col.key] ?? '')}
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {shouldPaginate && (
        <div className="flex flex-col gap-2 border-t border-border/60 px-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-muted-foreground">
            Showing {(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, data.length)} of {data.length}
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handlePrevious} disabled={safePage <= 1}>
              Previous
            </Button>
            <span className="min-w-16 text-center text-xs text-muted-foreground">
              {safePage} / {pageCount}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleNext} disabled={safePage >= pageCount}>
              Next
            </Button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
