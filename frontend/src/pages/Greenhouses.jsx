import { useState } from "react";
export default function Greenhouses() {
  const [deviceCode, setDeviceCode] = useState("");
  const [message, setMessage] = useState("");
  return <div className="greenhouse-layout"><section className="panel"><h2>My Greenhouses</h2><p>Your greenhouses will appear here once the account service is connected.</p></section>
    <section className="panel"><h2>Add New Device</h2><ol className="setup-steps"><li>Plug in the ESP32 device.</li><li>On your phone, connect to the device's setup Wi-Fi network and enter your greenhouse Wi-Fi details.</li><li>Scan the QR code on the device with your phone camera and enter the pairing code below.</li></ol>
      <form className="account-form" onSubmit={(event) => { event.preventDefault(); setMessage("The device pairing service is not connected yet. The device was not added to your account."); }}>
        <label>Device pairing code<input value={deviceCode} onChange={(event) => setDeviceCode(event.target.value)} required maxLength={256} /></label><button className="primary-button" type="submit">Add Device</button>
      </form>{message && <p role="status">{message}</p>}<p>The QR code format and device security will be defined together with the backend and ESP32.</p></section></div>;
}
