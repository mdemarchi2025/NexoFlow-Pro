// User Cliente. Componente do rodapé do site, usado em páginas públicas.
import Link from "next/link";
import { Twitter, Linkedin, Facebook } from "lucide-react";
import { Logo } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8 items-center text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Logo className="h-6 w-6 text-primary" />
            <span className="font-headline font-bold text-lg">NexoFlow</span>
          </div>

          <div className="flex justify-center text-sm text-muted-foreground order-last md:order-none gap-4">
            <p className="mr-2">© {new Date().getFullYear()} OpenMid_Connect, Inc.</p>
            <Link href="/docs" className="hover:text-primary">Docs</Link>
            <Link href="/privacy" className="hover:text-primary">Privacidade</Link>
            <Link href="/careers" className="hover:text-primary">Carreiras</Link>
          </div>

          <div className="flex items-center gap-4 justify-center md:justify-end">
            <Link href="#" aria-label="Twitter">
              <Twitter className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="#" aria-label="LinkedIn">
              <Linkedin className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
            <Link href="#" aria-label="Facebook">
              <Facebook className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
