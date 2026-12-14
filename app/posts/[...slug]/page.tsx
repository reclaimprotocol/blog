import { posts } from "#site/content";
import { MDXContent } from "@/components/mdx-components";
import { notFound } from "next/navigation";

import "@/styles/mdx.css";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { ArticleToc } from "@/components/article-toc";
import { flattenToc } from "@/lib/toc";

interface PostPageProps {
  params: {
    slug: string[];
  };
}

async function getPostFromParams(params: PostPageProps["params"]) {
  const slug = params?.slug?.join("/");
  const post = posts.find((post) => post.slugAsParams === slug);

  return post;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const post = await getPostFromParams(params);

  if (!post) {
    return {};
  }
  const ogSearchParams = new URLSearchParams();
  ogSearchParams.set("title", post.title);
  return {
    title: `${post.title} | ${siteConfig.name}`,
    description: post.description,
    authors: { name: siteConfig.author },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url: post.slug,
      images: [
        {
          url: post.img ? siteConfig.url + post.img : "",
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.img ? siteConfig.url + post.img : ""],
    },
  };
}

export async function generateStaticParams(): Promise<
  PostPageProps["params"][]
> {
  return posts.map((post) => ({ slug: post.slugAsParams.split("/") }));
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return date.toLocaleDateString("en-US", options);
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPostFromParams(params);
  if (!post || !post.published) {
    notFound();
  }

  const img = post.img ? post.img : "/images/notfound.png";
  const toc = flattenToc(post.toc);
  const hasToc = toc.length >= 2;

  return (
    <div
      className="rc-page site-page article-layout"
      data-width="xl"
      data-has-toc={hasToc || undefined}
    >
      {hasToc ? <ArticleToc entries={toc} /> : null}
      <article className="article-body">
      <header className="rc-page-header article-header">
        <div>
          <h1>{post.title}</h1>
          <div className="rc-page-header__meta">
            <span>{post.author}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={new Date(post.date).toISOString()}>
              {formatDate(post.date)}
            </time>
          </div>
        </div>
      </header>
      <img
        src={img}
        alt=""
        className="article-hero"
        width={1920}
        height={1080}
      />
      <div className="prose dark:prose-invert max-w-none">
        <MDXContent code={post.body} />
      </div>
      </article>
    </div>
  );
}
