import Link from "next/link";
import { RcIcon } from "@/components/design/rc-icon";

interface QueryPaginationProps {
  currentPage: number;
  totalPages: number;
}

const pageHref = (page: number) => (page <= 1 ? "/posts" : `/posts?page=${page}`);

export function QueryPagination({ currentPage, totalPages }: QueryPaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav className="rc-pagination site-pagination" aria-label="Pagination">
      {currentPage > 1 ? (
        <Link className="rc-button" href={pageHref(currentPage - 1)} rel="prev">
          Previous
        </Link>
      ) : null}
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <Link
          key={page}
          className="rc-button"
          data-icon-only
          href={pageHref(page)}
          aria-label={`Page ${page}`}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page}
        </Link>
      ))}
      {currentPage < totalPages ? (
        <Link className="rc-button" href={pageHref(currentPage + 1)} rel="next">
          Next
          <RcIcon name="arrowRight" />
        </Link>
      ) : null}
    </nav>
  );
}
