import { useState } from "react";
export default function Account() {
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  return <section className="panel account-panel"><h2>My Account</h2><p>You will be able to log in or sign up once the account service is ready.</p>
    <div className="account-tabs"><button type="button" aria-pressed={mode === "login"} onClick={() => { setMode("login"); setMessage(""); }}>Log In</button><button type="button" aria-pressed={mode === "register"} onClick={() => { setMode("register"); setMessage(""); }}>Sign Up</button></div>
    <form className="account-form" onSubmit={(event) => { event.preventDefault(); setMessage("The account service is not connected yet. No information was sent and you are not logged in."); }}>
      {mode === "register" && <label>Full name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required /></label>
      <button type="submit" className="primary-button">{mode === "login" ? "Log In" : "Sign Up"}</button>
    </form>{message && <p role="status">{message}</p>}</section>;
}
