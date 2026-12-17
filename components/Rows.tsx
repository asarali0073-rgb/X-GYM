import Link from "next/link";

export default function Rows({ items, cta, href }: { items: string[][]; cta: string; href: string }) {
  return (
    <>
      <ul className="rows">
        {items.map(([name, text, meta]) => (
          <li key={name} id={name.toLowerCase().replace(/ /g, "-")}>
            <h2>{name}</h2>
            <p>{text}</p>
            <span>{meta}</span>
          </li>
        ))}
      </ul>
      <Link className="pill apricot cta" href={href}>{cta}</Link>
    </>
  );
}
