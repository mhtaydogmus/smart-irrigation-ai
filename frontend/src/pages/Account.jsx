import { useState } from "react";
export default function Account() {
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  return <section className="panel account-panel"><h2>Hesabım</h2><p>Hesap bağlantısı hazır olduğunda giriş yapabilir veya kayıt olabilirsin.</p>
    <div className="account-tabs"><button type="button" aria-pressed={mode === "login"} onClick={() => { setMode("login"); setMessage(""); }}>Giriş yap</button><button type="button" aria-pressed={mode === "register"} onClick={() => { setMode("register"); setMessage(""); }}>Kayıt ol</button></div>
    <form className="account-form" onSubmit={(event) => { event.preventDefault(); setMessage("Hesap servisi henüz bağlı değil. Bilgiler gönderilmedi ve giriş yapılmadı."); }}>
      {mode === "register" && <label>Ad soyad<input name="name" autoComplete="name" required /></label>}
      <label>E-posta<input name="email" type="email" autoComplete="email" required /></label>
      <label>Şifre<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required /></label>
      <button type="submit" className="primary-button">{mode === "login" ? "Giriş yap" : "Kayıt ol"}</button>
    </form>{message && <p role="status">{message}</p>}</section>;
}
