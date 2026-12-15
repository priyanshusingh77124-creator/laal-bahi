"use client";

import { useEffect, useState } from "react";

/** The QR library loads only when an invoice has a UPI ID */
export function PayQr({ text, label, caption, upi }: { text: string; label: string; caption: string; upi: string }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let current = true;
    import("qrcode")
      .then(({ default: QRCode }) => QRCode.toString(text, { type: "svg", margin: 0, errorCorrectionLevel: "M" }))
      .then((result) => current && setSvg(result))
      // Without the picture the UPI ID below still works
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [text]);

  return (
    <div>
      <p className="font-semibold">{caption}</p>
      <div className="mt-2 size-32">{svg && <div role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />}</div>
      <p className="mt-2 break-all">{upi}</p>
    </div>
  );
}
