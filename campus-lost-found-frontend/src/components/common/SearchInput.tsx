import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

interface SearchInputProps {
  className?: string;
  defaultValue?: string;
  placeholder?: string;
  showSubmit?: boolean;
  onSearch?: (query: string) => void;
}

export function SearchInput({
  className,
  defaultValue = "",
  placeholder = "Tìm ví, điện thoại, thẻ sinh viên...",
  showSubmit = false,
  onSearch,
}: SearchInputProps) {
  const [query, setQuery] = useState(defaultValue);

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  function submitSearch(nextQuery = query) {
    onSearch?.(nextQuery.trim());
  }

  function clearSearch() {
    setQuery("");
    onSearch?.("");
  }

  return (
    <form
      className={cn("flex w-full gap-2", className)}
      onSubmit={(event) => {
        event.preventDefault();
        submitSearch();
      }}
      role="search"
    >
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Tìm kiếm bài đăng thất lạc"
          className="h-10 rounded-full bg-secondary pl-9 pr-10 shadow-none"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={clearSearch}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {showSubmit ? (
        <Button type="submit">
          <Search aria-hidden="true" className="h-4 w-4" />
          Tìm
        </Button>
      ) : null}
    </form>
  );
}
