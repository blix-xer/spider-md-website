
import "./globals.css";
import ParticleNetwork from "./components/particleNetwork";

export const metadata = {
  title: "SPIDER-MD | Your Bot. Your Ecosystem.",
  description:
    "The official SPIDER-MD ecosystem. Connect, deploy, manage plugins and build your own WhatsApp bot experience.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ParticleNetwork />
        {children}
      </body>
    </html>
  );
}
