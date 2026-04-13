import { TrendingUp } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/30 backdrop-blur-sm py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary rounded-lg">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl tracking-tight">Trading Community</span>
          </div>

          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Trading Community. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
