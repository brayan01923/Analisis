import React, { useState } from "react";
import { Analysis, Comment } from "@/src/types";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight,
  MessageSquare,
  Maximize2,
  X,
  Pencil,
  Type,
  Eraser,
  Undo,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Palette as PaletteIcon
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "motion/react";

interface AnalysisDetailViewProps {
  analysis: Analysis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  comments: Comment[];
  onAddComment: (text: string) => Promise<void>;
  onSaveAnnotations: (analysisId: string, annotations: string[]) => Promise<void>;
}

export function AnalysisDetailView({ 
  analysis, 
  open, 
  onOpenChange, 
  comments,
  onAddComment,
  onSaveAnnotations
}: AnalysisDetailViewProps) {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [drawColor, setDrawColor] = useState("#ef4444"); // Red default
  const [drawTool, setDrawTool] = useState<'pencil' | 'text'>('pencil');
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const displayCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawHistory, setDrawHistory] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setDrawHistory([]);
    }
  };

  // Load annotations when image changes
  React.useEffect(() => {
    if (analysis && analysis.annotations && analysis.annotations[currentImgIndex]) {
      const canvas = canvasRef.current;
      const displayCanvas = displayCanvasRef.current;
      const loadImg = (targetCanvas: HTMLCanvasElement | null) => {
        if (!targetCanvas) return;
        const ctx = targetCanvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
        const img = new Image();
        img.src = analysis.annotations![currentImgIndex];
        img.onload = () => ctx.drawImage(img, 0, 0);
      };
      loadImg(canvas);
      loadImg(displayCanvas);
      setDrawHistory([analysis.annotations[currentImgIndex]]);
    } else {
      clearCanvas();
    }
  }, [currentImgIndex, analysis?.id]);

  if (!analysis) return null;

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setIsSaving(true);
    try {
      const newAnnotations = [...(analysis.annotations || [])];
      // Ensure the array is long enough
      while (newAnnotations.length < analysis.images.length) {
        newAnnotations.push("");
      }
      newAnnotations[currentImgIndex] = canvas.toDataURL();
      await onSaveAnnotations(analysis.id, newAnnotations);
      
      // Update display canvas
      const displayCanvas = displayCanvasRef.current;
      if (displayCanvas) {
        const ctx = displayCanvas.getContext('2d');
        ctx?.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
        ctx?.drawImage(canvas, 0, 0);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawMode || drawTool !== 'pencil') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left) * scaleX;
    const y = (('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top) * scaleY;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !drawMode || drawTool !== 'pencil') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left) * scaleX;
    const y = (('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top) * scaleY;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveToHistory();
    }
  };

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      setDrawHistory(prev => [...prev, canvas.toDataURL()]);
    }
  };

  const undoDraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = [...drawHistory];
    newHistory.pop();
    setDrawHistory(newHistory);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (newHistory.length > 0) {
      const img = new Image();
      img.src = newHistory[newHistory.length - 1];
      img.onload = () => ctx.drawImage(img, 0, 0);
    }
  };

  const addText = (e: React.MouseEvent) => {
    if (!drawMode || drawTool !== 'text') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const text = prompt("Escribe tu anotación:");
    if (text) {
      ctx.font = "bold 24px sans-serif";
      ctx.fillStyle = drawColor;
      ctx.fillText(text, x, y);
      saveToHistory();
    }
  };

  const statusConfig = {
    pending: { color: 'bg-yellow-500/10 text-yellow-500', icon: Clock, label: 'Pendiente' },
    success: { color: 'bg-green-500/10 text-green-500', icon: CheckCircle2, label: 'Correcto' },
    fail: { color: 'bg-red-500/10 text-red-500', icon: XCircle, label: 'Incorrecto' },
  };

  const StatusIcon = statusConfig[analysis.status].icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[90vw] md:max-w-[80vw] lg:max-w-[1000px] h-[90vh] flex flex-col p-0 overflow-hidden">
        <div className="flex flex-col md:flex-row h-full">
          {/* Left Side: Images */}
          <div className="flex-1 bg-black flex flex-col relative group">
            <div className="flex-1 flex items-center justify-center overflow-hidden cursor-zoom-in relative group/img" onClick={() => setIsZoomed(true)}>
              <AnimatePresence mode="wait">
                <motion.img 
                  key={currentImgIndex}
                  src={analysis.images[currentImgIndex]} 
                  alt={`Análisis ${currentImgIndex + 1}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover/img:scale-[1.02]"
                />
              </AnimatePresence>
              
              {/* Display Canvas (Non-interactive) */}
              <canvas
                ref={displayCanvasRef}
                width={1920}
                height={1080}
                className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-300 ${showAnnotations ? 'opacity-100' : 'opacity-0'}`}
              />

              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover/img:opacity-100 gap-4">
                <div className="bg-black/40 backdrop-blur-md p-3 rounded-full text-white flex items-center gap-2">
                  <Maximize2 className="w-6 h-6" />
                  <span className="text-sm font-medium">Ampliar</span>
                </div>
                <div className="bg-black/40 backdrop-blur-md p-3 rounded-full text-white flex items-center gap-2">
                  <Pencil className="w-6 h-6" />
                  <span className="text-sm font-medium">Dibujar</span>
                </div>
              </div>
            </div>

            {analysis.images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/40 hover:bg-black/60 text-white"
                  onClick={() => setCurrentImgIndex((prev) => (prev - 1 + analysis.images.length) % analysis.images.length)}
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-black/40 hover:bg-black/60 text-white"
                  onClick={() => setCurrentImgIndex((prev) => (prev + 1) % analysis.images.length)}
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                  {analysis.images.map((_, i) => (
                    <button 
                      key={i} 
                      onClick={() => setCurrentImgIndex(i)}
                      className={`h-1.5 rounded-full transition-all ${i === currentImgIndex ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'}`} 
                    />
                  ))}
                </div>
              </>
            )}
            
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge variant="secondary" className="bg-black/40 backdrop-blur-md text-white border-none">
                {currentImgIndex === 0 ? 'Antes' : currentImgIndex === analysis.images.length - 1 ? 'Después' : `Paso ${currentImgIndex + 1}`}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full bg-black/40 hover:bg-black/60 text-white"
                onClick={(e) => { e.stopPropagation(); setShowAnnotations(!showAnnotations); }}
                title={showAnnotations ? "Ocultar dibujos" : "Mostrar dibujos"}
              >
                {showAnnotations ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              </Button>
            </div>

            {/* Status Overlay */}
            <AnimatePresence>
              {analysis.status !== 'pending' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div className={`p-6 rounded-full backdrop-blur-md ${analysis.status === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                    {analysis.status === 'success' ? (
                      <CheckCircle2 className="w-32 h-32 drop-shadow-2xl" />
                    ) : (
                      <XCircle className="w-32 h-32 drop-shadow-2xl" />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Side: Info & Comments */}
          <div className="w-full md:w-[350px] lg:w-[400px] bg-card flex flex-col border-l border-border/50">
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-sm font-semibold">{analysis.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(analysis.createdAt, { addSuffix: true, locale: es })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      <TrendingUp className="w-4 h-4" />
                      {analysis.pair}
                    </Badge>
                    <Badge variant="outline" className={`border-none px-3 py-1 ${statusConfig[analysis.status].color}`}>
                      <StatusIcon className="w-4 h-4 mr-1.5" />
                      {statusConfig[analysis.status].label}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {analysis.date}
                  </div>

                  <p className="text-sm leading-relaxed text-foreground/90">
                    {analysis.comment}
                  </p>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confluencias</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.confluences.map((conf, i) => (
                        <Badge key={i} variant="outline" className="text-[11px] font-normal">
                          {conf}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <MessageSquare className="w-4 h-4" />
                    Comentarios ({comments.length})
                  </div>
                  
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold">{comment.userName}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {formatDistanceToNow(comment.createdAt, { addSuffix: true, locale: es })}
                            </p>
                          </div>
                          <p className="text-xs text-foreground/80">
                            {comment.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-border/50 bg-muted/30">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const input = form.elements.namedItem('comment') as HTMLInputElement;
                  if (input.value.trim()) {
                    onAddComment(input.value.trim());
                    input.value = '';
                  }
                }}
                className="flex gap-2"
              >
                <input 
                  name="comment"
                  placeholder="Escribe un comentario..." 
                  className="flex-1 bg-background border border-input rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <Button type="submit" size="sm">Enviar</Button>
              </form>
            </div>
          </div>
        </div>

        {/* Zoom Overlay */}
        <AnimatePresence>
          {isZoomed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 ${!drawMode ? 'cursor-zoom-out' : 'cursor-crosshair'}`}
              onClick={() => !drawMode && setIsZoomed(false)}
            >
              <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                <motion.img 
                  src={analysis.images[currentImgIndex]} 
                  alt="Zoomed analysis"
                  className="max-w-full max-h-full object-contain pointer-events-none"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                />
                
                {/* Drawing Canvas */}
                <canvas
                  ref={canvasRef}
                  width={1920} // High res internal
                  height={1080}
                  className={`absolute inset-0 w-full h-full object-contain ${drawMode ? 'pointer-events-auto' : 'pointer-events-none'}`}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onClick={addText}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />

                {/* Drawing Toolbar */}
                <div className="absolute right-4 top-4 flex flex-col gap-2 bg-black/80 backdrop-blur-xl p-3 rounded-2xl border border-white/20 shadow-2xl z-[110]">
                  <Button 
                    variant={drawMode ? "default" : "secondary"} 
                    size="icon" 
                    className={`h-12 w-12 rounded-xl transition-all ${drawMode ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/40' : 'bg-white/10 text-white hover:bg-white/20'}`}
                    onClick={() => setDrawMode(!drawMode)}
                    title={drawMode ? "Desactivar dibujo" : "Activar dibujo"}
                  >
                    <Pencil className="w-6 h-6" />
                  </Button>
                  
                  {drawMode && (
                    <>
                      <div className="h-px bg-white/10 mx-1" />
                      <Button 
                        variant={drawTool === 'pencil' ? "secondary" : "ghost"} 
                        size="icon" 
                        className="h-10 w-10 text-white"
                        onClick={() => setDrawTool('pencil')}
                        title="Lápiz"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant={drawTool === 'text' ? "secondary" : "ghost"} 
                        size="icon" 
                        className="h-10 w-10 text-white"
                        onClick={() => setDrawTool('text')}
                        title="Texto"
                      >
                        <Type className="w-4 h-4" />
                      </Button>
                      <div className="h-px bg-white/10 mx-1" />
                      {['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#ffffff'].map(color => (
                        <button
                          key={color}
                          className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${drawColor === color ? 'border-white' : 'border-transparent'}`}
                          style={{ backgroundColor: color }}
                          onClick={() => setDrawColor(color)}
                        />
                      ))}
                      <div className="h-px bg-white/10 mx-1" />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 text-white hover:text-rose-400"
                        onClick={undoDraw}
                        disabled={drawHistory.length === 0}
                        title="Deshacer"
                      >
                        <Undo className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 text-white hover:text-rose-500"
                        onClick={clearCanvas}
                        title="Limpiar todo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="h-px bg-white/10 mx-1" />
                      <Button 
                        variant="default" 
                        size="icon" 
                        className={`h-10 w-10 bg-green-600 hover:bg-green-500 text-white ${isSaving ? 'animate-pulse' : ''}`}
                        onClick={handleSave}
                        disabled={isSaving}
                        title="Guardar dibujos"
                      >
                        <Save className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-6 right-6 text-white hover:bg-white/10 h-12 w-12 rounded-full"
                onClick={(e) => { e.stopPropagation(); setIsZoomed(false); }}
              >
                <X className="w-8 h-8" />
              </Button>
              
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm font-medium flex gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-white hover:bg-white/10"
                    onClick={() => setShowAnnotations(!showAnnotations)}
                  >
                    {showAnnotations ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </Button>
                  <span>{drawMode ? "Modo Dibujo Activo" : "Haz clic en cualquier lugar para cerrar"}</span>
                </div>
                {drawMode && (
                  <Button variant="link" className="text-white h-auto p-0 text-xs underline" onClick={() => setDrawMode(false)}>
                    Finalizar
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
