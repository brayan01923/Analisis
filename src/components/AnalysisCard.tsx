import React, { useState } from "react";
import { Analysis } from "@/src/types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  MessageCircle, 
  Calendar, 
  TrendingUp, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "motion/react";

interface AnalysisCardProps {
  analysis: Analysis;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdateStatus?: (id: string, status: 'success' | 'fail' | 'pending') => void;
  onViewDetails?: (analysis: Analysis) => void;
  currentUserId?: string;
}

export function AnalysisCard({ 
  analysis, 
  onLike, 
  onComment, 
  onDelete, 
  onUpdateStatus,
  onViewDetails,
  currentUserId 
}: AnalysisCardProps) {
  const isLiked = currentUserId ? analysis.likes.includes(currentUserId) : false;
  const isOwner = currentUserId === analysis.userId;
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  const statusConfig = {
    pending: { color: 'bg-yellow-500/10 text-yellow-500', icon: Clock, label: 'Pendiente' },
    success: { color: 'bg-green-500/10 text-green-500', icon: CheckCircle2, label: 'Correcto' },
    fail: { color: 'bg-red-500/10 text-red-500', icon: XCircle, label: 'Incorrecto' },
  };

  const StatusIcon = statusConfig[analysis.status].icon;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev + 1) % analysis.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev - 1 + analysis.images.length) % analysis.images.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className="overflow-hidden border-none shadow-lg bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer group"
        onClick={() => onViewDetails?.(analysis)}
      >
        <CardHeader className="p-4 flex flex-row items-center space-x-4">
          <div className="flex-1">
            <p className="text-sm font-semibold">{analysis.userName}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(analysis.createdAt, { addSuffix: true, locale: es })}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="secondary" className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {analysis.pair}
            </Badge>
            <Badge variant="outline" className={`text-[10px] border-none ${statusConfig[analysis.status].color}`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusConfig[analysis.status].label}
            </Badge>
          </div>
        </CardHeader>
        
        <div className="relative aspect-video bg-muted overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img 
              key={currentImgIndex}
              src={analysis.images[currentImgIndex]} 
              alt={`Análisis ${currentImgIndex + 1}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="object-cover w-full h-full"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>

          {analysis.images.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={prevImage}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/20 hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={nextImage}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                {analysis.images.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1 rounded-full transition-all ${i === currentImgIndex ? 'w-4 bg-white' : 'w-1 bg-white/50'}`} 
                  />
                ))}
              </div>
            </>
          )}
          
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
            <div className="p-1.5 bg-black/40 backdrop-blur-md rounded-lg text-white">
              <Maximize2 className="w-4 h-4" />
            </div>
          </div>

          {/* Status Overlay */}
          <AnimatePresence>
            {analysis.status !== 'pending' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className={`p-4 rounded-full backdrop-blur-md ${analysis.status === 'success' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                  {analysis.status === 'success' ? (
                    <CheckCircle2 className="w-16 h-16 drop-shadow-lg" />
                  ) : (
                    <XCircle className="w-16 h-16 drop-shadow-lg" />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            {analysis.date}
          </div>
          <p className="text-sm line-clamp-2">{analysis.comment}</p>
          <div className="flex flex-wrap gap-1">
            {analysis.confluences.slice(0, 3).map((conf, i) => (
              <Badge key={i} variant="outline" className="text-[10px] py-0 px-2">
                {conf}
              </Badge>
            ))}
            {analysis.confluences.length > 3 && (
              <span className="text-[10px] text-muted-foreground">+{analysis.confluences.length - 3}</span>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex items-center justify-between border-t border-border/50">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className={`gap-2 h-8 px-2 ${isLiked ? 'text-rose-500' : ''}`}
              onClick={(e) => { e.stopPropagation(); onLike(analysis.id); }}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span className="text-xs">{analysis.likes.length}</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2 h-8 px-2"
              onClick={(e) => { e.stopPropagation(); onComment(analysis.id); }}
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-xs">Comentar</span>
            </Button>
          </div>

          {isOwner && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
                onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(analysis.id, 'success'); }}
                title="Marcar como correcto"
              >
                <CheckCircle2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(analysis.id, 'fail'); }}
                title="Marcar como incorrecto"
              >
                <XCircle className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => { e.stopPropagation(); onDelete?.(analysis.id); }}
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}
