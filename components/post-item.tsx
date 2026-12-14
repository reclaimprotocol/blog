import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface PostItemProps {
  slug: string;
  title: string;
  description?: string;
  img?: string;
  author?: string;
  date: string;
}

/** A post as an rc-link-card with the design system's glass lift and pointer glow. */
export function PostItem({
  slug,
  title,
  description,
  img = "/images/notfound.png",
  date,
  author,
}: PostItemProps) {
  return (
    <Link className="rc-card rc-link-card post-card" data-glass href={`/${slug}`}>
      <img
        className="post-card__media"
        src={img}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className="rc-link-card__head">
        <strong>{title}</strong>
      </span>
      {description ? (
        <span className="rc-link-card__desc">{description}</span>
      ) : null}
      <span className="rc-link-card__foot">
        <span>{author}</span>
        <time dateTime={new Date(date).toISOString()}>{formatDate(date)}</time>
      </span>
    </Link>
  );
}

export const MainPostItem = PostItem;
