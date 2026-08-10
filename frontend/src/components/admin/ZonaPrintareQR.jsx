import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

function linkMasa(masa) {
  return window.location.origin + '/masa/' + masa.id + '?token=' + masa.tokenQr;
}

export default function ZonaPrintareQR({ mese }) {
  const [coduri, setCoduri] = useState({});

  useEffect(() => {
    let activ = true;

    Promise.all(
      mese.map((masa) =>
        QRCode.toDataURL(linkMasa(masa), { margin: 1, width: 300 }).then((url) => [masa.id, url])
      )
    ).then((perechi) => {
      if (activ) setCoduri(Object.fromEntries(perechi));
    });

    return () => {
      activ = false;
    };
  }, [mese]);

  return (
    <div className="zona-printare">
      {mese.map((masa) => (
        <div className="card-printare-masa" key={masa.id}>
          {coduri[masa.id] && <img src={coduri[masa.id]} alt={'Cod QR masa ' + masa.numar} />}
          <p>Masa {masa.numar}</p>
        </div>
      ))}
    </div>
  );
}
