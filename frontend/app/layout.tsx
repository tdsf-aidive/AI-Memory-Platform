export const metadata = {
  title: "AI Memory Platform",
  description: "Next.js UI for AI Memory Platform POC",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
