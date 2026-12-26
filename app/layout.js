import Script from "next/script";
import "./globals.css";

export const metadata = { title: "AR Menu", description: "See your dishes in AR before you order." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
