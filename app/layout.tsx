import "./globals.css";

export const metadata = {
  title: "Agenda Universitária",
  description: "Sistema de reservas de salas e aulas"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br">
      <body>{children}</body>
    </html>
  );
}
