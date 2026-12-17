import Link from "next/link";
import Page from "../../components/Page";

export const metadata = { title: "Membership | X GYM" };

const PLANS = [
  ["Core", "3,000", "Full gym floor", "Open early till late", "Locker access"],
  ["Pro", "5,000", "Everything in Core", "All group classes", "Monthly progress check"],
  ["Elite", "9,000", "Everything in Pro", "Personal coaching", "Recovery area"],
];

export default function Membership() {
  return (
    <Page title="Membership" intro="Monthly plans. Start with a free trial and decide after.">
      <div className="tiers">
        {PLANS.map(([name, price, ...perks]) => (
          <section className="glass" key={name} id={name.toLowerCase()}>
            <h2>{name}</h2>
            <p className="price">Rs {price} <small>per month</small></p>
            <ul>{perks.map((x) => <li key={x}>{x}</li>)}</ul>
            <Link className="pill apricot" href={`/visit?plan=${name}`}>Choose {name}</Link>
          </section>
        ))}
      </div>
    </Page>
  );
}
