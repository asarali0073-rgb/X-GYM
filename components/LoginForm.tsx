"use client";
import { useState } from "react";

export default function LoginForm() {
  const [sent, setSent] = useState(false);
  return (
    <form className="form glass narrow" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label>Email<input type="email" required autoComplete="email" /></label>
      <label>Password<input type="password" required autoComplete="current-password" /></label>
      <button className="pill apricot" type="submit">Log in</button>
      {sent && <p role="status">Demo only: member accounts are not connected yet.</p>}
    </form>
  );
}
