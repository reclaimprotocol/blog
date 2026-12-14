import { posts } from "#site/content";
import { PostItem } from "@/components/post-item";
import { QueryPagination } from "@/components/query-pagination";
import { sortPosts } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Reclaim Protocol",
  description:
    "Research, engineering notes, and product updates from Reclaim Protocol.",
};

const POSTS_PER_PAGE = 9;

interface BlogPageProps {
  searchParams: {
    page?: string;
  };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const sortedPosts = sortPosts(posts.filter((post) => post.published));
  const totalPages = Math.max(1, Math.ceil(sortedPosts.length / POSTS_PER_PAGE));
  const requested = Number(searchParams?.page) || 1;
  const currentPage = Math.min(Math.max(1, requested), totalPages);

  const displayPosts = sortedPosts.slice(
    POSTS_PER_PAGE * (currentPage - 1),
    POSTS_PER_PAGE * currentPage,
  );

  return (
    <section className="rc-page site-page" data-width="xl">
      <header className="rc-page-header">
        <div>
          <span className="rc-eyebrow">Blog</span>
          <h1>Notes from Reclaim Protocol</h1>
          <p>
            Research, engineering deep dives, and product updates on web
            proofs.
          </p>
        </div>
      </header>
      {displayPosts.length > 0 ? (
        <ul className="rc-grid post-grid">
          {displayPosts.map((post) => (
            <li key={post.slug}>
              <PostItem
                img={post.img}
                author={post.author}
                slug={post.slug}
                date={post.date}
                title={post.title}
                description={post.description}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rc-empty-state">
          <span>No posts yet.</span>
        </p>
      )}
      <QueryPagination currentPage={currentPage} totalPages={totalPages} />
    </section>
  );
}
