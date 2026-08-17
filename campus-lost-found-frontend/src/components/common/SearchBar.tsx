import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/utils/cn";

interface SearchBarProps {
  className?: string;
  defaultValue?: string;
  placeholder?: string;
  size?: "default" | "large";
  submitLabel?: string;
  onSearch: (query: string) => void;
}

export function SearchBar({
  className,
  defaultValue = "",
  onSearch,
  placeholder = "Tìm ví, điện thoại, thẻ sinh viên...",
  size = "default",
  submitLabel = "Tìm kiếm",
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  function submit(nextQuery = query) {
    onSearch(nextQuery.trim());
  }

  function clear() {
    setQuery("");
    onSearch("");
  }

  return (
    <form
      className={cn("flex w-full gap-2", className)}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      role="search"
    >
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground",
            size === "large" ? "h-5 w-5" : "h-4 w-4",
          )}
        />
        <Input
          aria-label="Tìm kiếm bài đăng thất lạc"
          className={cn(
            "rounded-full bg-card shadow-sm",
            size === "large" ? "h-12 pl-11 pr-11 text-base" : "h-10 pl-9 pr-10",
          )}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          type="search"
          value={query}
        />
        {query ? (
          <button
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={clear}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      <Button className={cn(size === "large" && "h-12 px-5")} type="submit">
        <Search aria-hidden="true" className="h-4 w-4" />
        <span className="hidden sm:inline">{submitLabel}</span>
      </Button>
    </form>
  );
}
