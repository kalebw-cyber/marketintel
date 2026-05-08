export const metadata = { title: "MARKETINTEL" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#030712" }}>
        {children}
      </body>
    </html>
  );
}