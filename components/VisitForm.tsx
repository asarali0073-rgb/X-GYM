"use client";
import { useEffect, useState, type FormEvent } from "react";

export default function VisitForm() {
  const [plan, setPlan] = useState("Free trial");
  const [done, setDone] = useState("");
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("plan");
    if (p && ["Core", "Pro", "Elite"].includes(p)) setPlan(p);
  }, []);
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    setDone(name);
  };
  if (done) return <p role="status" className="done">Thanks, {done}. This is a demo form, so your request was not sent. Please call or visit the front desk.</p>;
  return (
    <form className="form glass" onSubmit={send}>
      <label>Your name<input name="name" required pattern=".*\S.*" /></label>
      <label>Phone<input name="phone" type="tel" required minLength={10} /></label>
      <label>Interested in
        <select value={plan} onChange={(e) => setPlan(e.target.value)}>
          {["Free trial", "Core", "Pro", "Elite"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <label>Preferred day<input name="day" type="date" /></label>
      <button className="pill apricot" type="submit">Request visit</button>
    </form>
  );
}
