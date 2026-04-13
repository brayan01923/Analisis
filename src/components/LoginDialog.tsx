import React, { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, LogIn } from "lucide-react";

interface LoginDialogProps {
  open: boolean;
  onLogin: (name: string) => void;
}

export function LoginDialog({ open, onLogin }: LoginDialogProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent 
        className="sm:max-w-[400px] border-none shadow-2xl bg-card/95 backdrop-blur-xl"
        showCloseButton={false}
      >
        <DialogHeader className="space-y-3">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
            <User className="w-6 h-6 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold text-center">Bienvenido a Trading Community</DialogTitle>
          <DialogDescription className="text-center">
            Introduce tu nombre para entrar a la comunidad y compartir tus análisis.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">Tu Nombre</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                id="name"
                placeholder="Ej: Juan Pérez" 
                className="pl-10 h-12 bg-background/50 border-border/50 focus:ring-primary/50"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>
          </div>
          
          <Button type="submit" className="w-full h-12 text-base font-semibold gap-2 shadow-lg shadow-primary/20" disabled={!name.trim()}>
            <LogIn className="w-5 h-5" />
            Entrar a la Aplicación
          </Button>
        </form>
        
        <DialogFooter className="sm:justify-center">
          <p className="text-[10px] text-muted-foreground text-center uppercase tracking-widest">
            Trading Community • v1.0
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
