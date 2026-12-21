import Nav from "./Nav";
import Footer from "./Footer";
import CommandPalette from "./CommandPalette";

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <CommandPalette />
    </>
  );
}
