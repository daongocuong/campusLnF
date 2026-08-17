import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

interface PaginationProps {
  className?: string;
  currentPage: number;
  disabled?: boolean;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 1) {
    return [];
  }

  const start = Math.max(0, currentPage - 2);
  const end = Math.min(totalPages - 1, currentPage + 2);

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function Pagination({
  className,
  currentPage,
  disabled = false,
  onPageChange,
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <nav
      aria-label="Phân trang"
      className={cn("flex flex-wrap items-center justify-center gap-2", className)}
    >
      <Button
        aria-label="Trang trước"
        disabled={disabled || currentPage <= 0}
        onClick={() => onPageChange(currentPage - 1)}
        type="button"
        variant="outline"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Trước
      </Button>
      {pageNumbers.map((page) => (
        <Button
          aria-current={page === currentPage ? "page" : undefined}
          className={cn("min-w-11", page === currentPage && "pointer-events-none")}
          disabled={disabled}
          key={page}
          onClick={() => onPageChange(page)}
          type="button"
          variant={page === currentPage ? "default" : "outline"}
        >
          {page + 1}
        </Button>
      ))}
      <Button
        aria-label="Trang sau"
        disabled={disabled || currentPage >= totalPages - 1}
        onClick={() => onPageChange(currentPage + 1)}
        type="button"
        variant="outline"
      >
        Sau
        <ChevronRight aria-hidden="true" className="h-4 w-4" />
      </Button>
    </nav>
  );
}
