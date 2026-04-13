import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuGroup,
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { TrendingUp, Settings, LogOut, User, PlusCircle } from "lucide-react";
import { UserProfile } from "@/src/types";

interface NavbarProps {
  user: UserProfile | null;
  onLogin: () => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  onOpenUpload: () => void;
}

export function Navbar({ user, onLogin, onLogout, onOpenSettings, onOpenUpload }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary rounded-lg">
            <TrendingUp className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block">Trading Community</span>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 hidden sm:flex"
                onClick={onOpenSettings}
              >
                <Settings className="w-4 h-4" />
                Configuración
              </Button>
              <Button 
                variant="default" 
                size="sm" 
                className="gap-2 hidden sm:flex"
                onClick={onOpenUpload}
              >
                <PlusCircle className="w-4 h-4" />
                Subir Análisis
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="sm:hidden"
                onClick={onOpenSettings}
              >
                <Settings className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="sm:hidden"
                onClick={onOpenUpload}
              >
                <PlusCircle className="w-5 h-5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" className="relative h-8 px-2 gap-2 rounded-lg" />}>
                    <User className="h-4 w-4" />
                    <span className="text-sm font-medium hidden sm:inline-block">{user?.displayName}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onOpenSettings}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Configuración</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-rose-500">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Cerrar Sesión</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button onClick={onLogin}>Iniciar Sesión</Button>
          )}
        </div>
      </div>
    </nav>
  );
}
