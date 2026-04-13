import React, { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Plus, Palette, Moon, Sun } from "lucide-react";
import { UserProfile } from "@/src/types";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserProfile;
  onSave: (updates: Partial<UserProfile>) => void;
}

export function SettingsDialog({ open, onOpenChange, user, onSave }: SettingsDialogProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [confluences, setConfluences] = useState<string[]>(user.confluences || []);
  const [newConfluence, setNewConfluence] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(user.isDarkMode);

  // Sync state when dialog opens
  React.useEffect(() => {
    if (open) {
      setDisplayName(user.displayName);
      setConfluences(user.confluences || []);
      setIsDarkMode(user.isDarkMode);
    }
  }, [open, user.displayName, user.confluences, user.isDarkMode]);

  const handleAddConfluence = () => {
    if (newConfluence.trim()) {
      setConfluences([...confluences, newConfluence.trim()]);
      setNewConfluence("");
    }
  };

  const handleRemoveConfluence = (index: number) => {
    setConfluences(confluences.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave({ displayName, confluences, isDarkMode });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configuración de Perfil</DialogTitle>
          <DialogDescription>
            Personaliza tu perfil, confluencias y el modo de visualización.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Nombre de Perfil</Label>
            <Input 
              id="displayName"
              placeholder="Tu nombre..." 
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            <Label className="flex items-center gap-2">
              <Moon className="w-4 h-4" />
              Modo de Visualización
            </Label>
            <div className="flex items-center gap-4">
              <Button
                variant={!isDarkMode ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={() => setIsDarkMode(false)}
              >
                <Sun className="w-4 h-4" />
                Modo Claro
              </Button>
              <Button
                variant={isDarkMode ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={() => setIsDarkMode(true)}
              >
                <Moon className="w-4 h-4" />
                Modo Noche
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <Label>Lista de Confluencias</Label>
            <div className="flex gap-2">
              <Input 
                placeholder="Nueva confluencia..." 
                value={newConfluence}
                onChange={(e) => setNewConfluence(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddConfluence()}
              />
              <Button size="icon" onClick={handleAddConfluence}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="h-[150px] w-full rounded-md border p-4">
              <div className="space-y-2">
                {confluences.map((conf, i) => (
                  <div key={i} className="flex items-center justify-between bg-muted/50 p-2 rounded-md text-sm">
                    {conf}
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveConfluence(i)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Guardar Cambios</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
