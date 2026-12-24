import { useState } from "react";
export default function Greenhouses() {
  const [deviceCode, setDeviceCode] = useState("");
  const [message, setMessage] = useState("");
  return <div className="greenhouse-layout"><section className="panel"><h2>Seralarım</h2><p>Kullanıcıya özel sera listesi hesap servisi bağlandığında burada görünecek.</p></section>
    <section className="panel"><h2>Yeni cihaz ekle</h2><ol className="setup-steps"><li>ESP32 cihazını prize tak.</li><li>Telefonundan cihazın kurulum Wi-Fi ağına bağlan ve sera ağının bilgilerini gir.</li><li>Cihaz üzerindeki QR kodunu telefonunun kamerasıyla okut ve eşleştirme kodunu aşağıya gir.</li></ol>
      <form className="account-form" onSubmit={(event) => { event.preventDefault(); setMessage("Cihaz eşleştirme servisi henüz bağlı değil. Cihaz hesabına eklenmedi."); }}>
        <label>Cihaz eşleştirme kodu<input value={deviceCode} onChange={(event) => setDeviceCode(event.target.value)} required maxLength={256} /></label><button className="primary-button" type="submit">Cihazı ekle</button>
      </form>{message && <p role="status">{message}</p>}<p>QR kodunun biçimi ve cihaz güvenliği backend ve ESP32 tarafıyla belirlenecek.</p></section></div>;
}
