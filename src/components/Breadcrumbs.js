import Link from "next/link";

export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      {items.map((item, index) => (
        <span className="breadcrumb-part" key={`${item.url}-${item.name}`}>
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          <Link href={item.url} aria-current={index === items.length - 1 ? "page" : undefined}>
            {item.name}
          </Link>
        </span>
      ))}
    </nav>
  );
}
