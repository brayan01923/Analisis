import { Button } from "@/components/ui/button";
import { TrendingUp, Users, ShieldCheck, Palette } from "lucide-react";
import { motion } from "motion/react";

interface HeroProps {
  onLogin: () => void;
}

export function Hero({ onLogin }: HeroProps) {
  return (
    <div className="relative overflow-hidden py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-8 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
          >
            <TrendingUp className="w-4 h-4" />
            <span>La red social para traders profesionales</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight"
          >
            Eleva tu Trading con <span className="text-primary">Análisis Colaborativo</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground"
          >
            Sube tus capturas, marca tus confluencias y recibe feedback real de otros traders. 
            Personaliza tu experiencia y domina los mercados juntos.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <Button size="lg" className="text-lg px-8" onClick={onLogin}>
              Empezar Ahora
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8">
              Explorar Análisis
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 rounded-2xl bg-card shadow-sm">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <p className="font-semibold">Comunidad Activa</p>
              <p className="text-xs text-muted-foreground text-center">Conecta con traders de todo el mundo.</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 rounded-2xl bg-card shadow-sm">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <p className="font-semibold">Roles y Permisos</p>
              <p className="text-xs text-muted-foreground text-center">Control total sobre quién ve y comenta.</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 rounded-2xl bg-card shadow-sm">
                <Palette className="w-6 h-6 text-primary" />
              </div>
              <p className="font-semibold">Personalizable</p>
              <p className="text-xs text-muted-foreground text-center">Ajusta los colores y confluencias a tu estilo.</p>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>
    </div>
  );
}
