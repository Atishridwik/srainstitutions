import { SiteImage } from "./site-image";
import type { PublicItem } from "@sra/platform/content";
export default function PublishedItems({
  items = [],
}: {
  items?: PublicItem[];
}) {
  if (!items.length) return null;
  return (
    <div className="published-items">
      {items.map((item) => (
        <article key={item.id}>
          {item.image && (
            <figure>
              <SiteImage
                src={item.image}
                alt={item.alt}
                width="640"
                height="360"
                loading="lazy"
              />
              <figcaption>{item.category}</figcaption>
            </figure>
          )}
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </article>
      ))}
    </div>
  );
}
