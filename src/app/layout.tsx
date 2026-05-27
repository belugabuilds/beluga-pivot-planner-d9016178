import "./globals.css";
export const metadata = { title: "Pivot Planner", description: "A private, structured workspace for solo founders to honestly assess their struggling business and map a realistic path forward." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
