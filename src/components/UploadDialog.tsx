import React, { useState, useRef } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { CURRENCY_PAIRS } from "@/src/constants";

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  confluences: string[];
  onUpload: (data: any) => Promise<void>;
}

export function UploadDialog({ open, onOpenChange, confluences, onUpload }: UploadDialogProps) {
  const [images, setImages] = useState<string[]>([]);
  const [pair, setPair] = useState(CURRENCY_PAIRS[0]);
  const [comment, setComment] = useState("");
  const [selectedConfluences, setSelectedConfluences] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleConfluence = (conf: string) => {
    setSelectedConfluences(prev => 
      prev.includes(conf) ? prev.filter(c => c !== conf) : [...prev, conf]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      alert("Máximo 5 imágenes por análisis.");
      return;
    }

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`La imagen ${file.name} es demasiado grande. Máximo 5MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (images.length === 0 || !comment) return;
    
    setIsUploading(true);
    try {
      await onUpload({
        images,
        pair,
        comment,
        confluences: selectedConfluences,
        date: new Date().toLocaleDateString('es-ES'),
      });
      onOpenChange(false);
      setImages([]);
      setComment("");
      setSelectedConfluences([]);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Subir Análisis de Trading</DialogTitle>
          <DialogDescription>
            Comparte tu configuración del mercado (antes y después). Puedes subir hasta 5 imágenes.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Imágenes del Análisis ({images.length}/5)</Label>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
              />
              
              <div className="grid grid-cols-2 gap-2">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-video rounded-md overflow-hidden border bg-muted group">
                    <img src={img} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-1 right-1 h-5 w-5"
                      onClick={() => removeImage(i)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                    <div className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1 rounded">
                      {i === 0 ? 'Antes' : i === images.length - 1 ? 'Después' : `Paso ${i + 1}`}
                    </div>
                  </div>
                ))}
                {images.length < 5 && (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-video rounded-md border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-1 text-muted-foreground"
                  >
                    <Upload className="w-5 h-5" />
                    <span className="text-[10px] font-medium">Añadir imagen</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Par de Divisas</Label>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" className="w-full justify-between" />}>
                    {pair}
                    <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[200px] max-h-[300px] overflow-y-auto">
                  {CURRENCY_PAIRS.map((p) => (
                    <DropdownMenuItem key={p} onClick={() => setPair(p)}>
                      {p}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Comentario</Label>
              <Input 
                placeholder="Explica tu análisis..." 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Confluencias Encontradas</Label>
              <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                <div className="space-y-3">
                  {confluences.map((conf) => (
                    <div key={conf} className="flex items-center space-x-2">
                      <Checkbox 
                        id={conf} 
                        checked={selectedConfluences.includes(conf)}
                        onCheckedChange={() => handleToggleConfluence(conf)}
                      />
                      <label 
                        htmlFor={conf}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {conf}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={isUploading || images.length === 0 || !comment}>
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Subiendo...
              </>
            ) : (
              "Publicar Análisis"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
