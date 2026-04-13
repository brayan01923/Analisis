/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { AnalysisCard } from "./components/AnalysisCard";
import { UploadDialog } from "./components/UploadDialog";
import { SettingsDialog } from "./components/SettingsDialog";
import { LoginDialog } from "./components/LoginDialog";
import { CommentSection } from "./components/CommentSection";
import { AnalysisDetailView } from "./components/AnalysisDetailView";
import { Footer } from "./components/Footer";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { UserProfile, Analysis, Comment } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { dbService } from "./lib/dbService";
import { supabase } from "./lib/supabase";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);
  const [detailedAnalysis, setDetailedAnalysis] = useState<Analysis | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    fetchAnalyses();
    
    // Subscribe to real-time changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'analyses'
        },
        () => {
          fetchAnalyses();
        }
      )
      .subscribe();

    // Check for existing user in localStorage
    const savedUser = localStorage.getItem("trading_hub_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      setIsLoginOpen(true);
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAnalyses = async () => {
    try {
      const data = await dbService.getAnalyses();
      // Use a Map to ensure uniqueness by ID, just in case
      const uniqueAnalyses = Array.from(new Map(data.map(a => [a.id, a])).values());
      setAnalyses(uniqueAnalyses);
    } catch (error) {
      console.error("Error fetching analyses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (name: string) => {
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}@guest.com`;
    
    try {
      // First, check if a user with this email already exists
      const existingUser = await dbService.getUserByEmail(email);
      
      if (existingUser) {
        setUser(existingUser);
        localStorage.setItem("trading_hub_user", JSON.stringify(existingUser));
        setIsLoginOpen(false);
        toast.success("Bienvenido de nuevo, " + existingUser.displayName);
        return;
      }

      // If not, create a new one
      const uid = Math.random().toString(36).substring(7);
      const newUser: UserProfile = {
        uid,
        email,
        displayName: name,
        role: 'trader',
        themeColor: '#3b82f6',
        isDarkMode: true,
        confluences: ["Order Block (OB)", "Liquidez (SSL/BSL)", "Ruptura de Estructura (BOS)", "FVG", "RSI Divergencia"]
      };
      
      const savedUser = await dbService.upsertUser(newUser);
      setUser(savedUser);
      localStorage.setItem("trading_hub_user", JSON.stringify(savedUser));
      setIsLoginOpen(false);
      toast.success("Bienvenido, " + name);
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Error al iniciar sesión");
    }
  };

  const openLogin = () => setIsLoginOpen(true);

  const handleLogout = () => {
    try {
      setUser(null);
      setDetailedAnalysis(null);
      setActiveAnalysisId(null);
      localStorage.removeItem("trading_hub_user");
      setIsLoginOpen(true);
      toast.info("Sesión cerrada");
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback to at least clear state
      setUser(null);
      setIsLoginOpen(true);
    }
  };

  const handleUpload = async (data: any) => {
    if (!user) return;
    try {
      await dbService.createAnalysis({
        ...data,
        userId: user.uid,
        userName: user.displayName,
      });
      // We don't manually update state here anymore, 
      // the real-time subscription will trigger fetchAnalyses()
      toast.success("¡Análisis publicado con éxito!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Error al publicar el análisis");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await dbService.deleteAnalysis(id);
      setAnalyses(analyses.filter(a => a.id !== id));
      toast.success("Análisis eliminado");
    } catch (error) {
      toast.error("Error al eliminar");
    }
  };

  const handleUpdateStatus = async (id: string, status: 'success' | 'fail' | 'pending') => {
    try {
      const updated = await dbService.updateAnalysis(id, { status });
      setAnalyses(analyses.map(a => a.id === id ? updated : a));
      toast.success(`Marcado como ${status === 'success' ? 'correcto' : 'incorrecto'}`);
    } catch (error) {
      toast.error("Error al actualizar estado");
    }
  };

  const handleLike = async (id: string) => {
    if (!user) {
      toast.error("Debes iniciar sesión para dar me gusta");
      return;
    }
    try {
      const updatedAnalysis = await dbService.toggleLike(id, user.uid);
      setAnalyses(analyses.map(a => a.id === id ? updatedAnalysis : a));
    } catch (error) {
      console.error("Error liking analysis:", error);
    }
  };

  // Handle comment subscriptions
  useEffect(() => {
    const analysisId = activeAnalysisId || detailedAnalysis?.id;
    if (!analysisId) return;

    const channel = supabase
      .channel(`comments-${analysisId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comments',
          filter: `analysisId=eq.${analysisId}`
        },
        async () => {
          const updatedComments = await dbService.getComments(analysisId);
          setComments(updatedComments);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeAnalysisId, detailedAnalysis?.id]);

  const handleOpenComments = async (id: string) => {
    setActiveAnalysisId(id);
    try {
      const data = await dbService.getComments(id);
      setComments(data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const handleViewDetails = async (analysis: Analysis) => {
    setDetailedAnalysis(analysis);
    try {
      const data = await dbService.getComments(analysis.id);
      setComments(data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const handleAddComment = async (text: string) => {
    const analysisId = activeAnalysisId || detailedAnalysis?.id;
    if (!user || !analysisId) return;
    try {
      await dbService.addComment({
        analysisId,
        userId: user.uid,
        userName: user.displayName,
        text,
      });
      // Real-time will handle state update
      toast.success("Comentario añadido");
    } catch (error) {
      toast.error("Error al añadir comentario");
    }
  };

  const handleSaveAnnotations = async (id: string, annotations: string[]) => {
    try {
      const updated = await dbService.updateAnalysis(id, { annotations });
      setAnalyses(analyses.map(a => a.id === id ? updated : a));
      if (detailedAnalysis?.id === id) {
        setDetailedAnalysis(updated);
      }
      toast.success("Dibujos guardados correctamente");
    } catch (error) {
      toast.error("Error al guardar dibujos");
    }
  };

  const handleSaveSettings = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    try {
      const updatedUser = await dbService.upsertUser({ ...user, ...updates });
      setUser(updatedUser);
      localStorage.setItem("trading_hub_user", JSON.stringify(updatedUser));
      toast.success("Configuración guardada");
    } catch (error) {
      toast.error("Error al guardar la configuración");
    }
  };

  // Apply dark mode
  useEffect(() => {
    if (user?.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user?.isDarkMode]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
        <Navbar 
          user={user} 
          onLogin={openLogin} 
          onLogout={handleLogout}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenUpload={() => setIsUploadOpen(true)}
        />

        <main className="pb-20">
          {!user && <Hero onLogin={openLogin} />}

          <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Análisis Recientes</h2>
                <p className="text-muted-foreground">Explora lo que otros traders están viendo en el mercado.</p>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-[400px] rounded-2xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : analyses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence mode="popLayout">
                  {analyses.map((analysis) => (
                    <div key={analysis.id}>
                      <AnalysisCard 
                        analysis={analysis} 
                        onLike={handleLike}
                        onComment={handleOpenComments}
                        onDelete={handleDelete}
                        onUpdateStatus={handleUpdateStatus}
                        onViewDetails={handleViewDetails}
                        currentUserId={user?.uid}
                      />
                    </div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-card/30 backdrop-blur-sm rounded-3xl border border-border/50">
                <div className="p-4 bg-primary/10 rounded-full">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">No hay análisis para mostrar</h3>
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    Sé el primero en compartir tu visión del mercado con la comunidad.
                  </p>
                </div>
                <Button onClick={openLogin} className="mt-4">
                  Empezar a compartir
                </Button>
              </div>
            )}
          </div>
        </main>

        <Footer />

        <LoginDialog 
          open={isLoginOpen} 
          onLogin={handleLogin} 
        />

        {user && (
          <>
            <UploadDialog 
              open={isUploadOpen} 
              onOpenChange={setIsUploadOpen}
              confluences={user.confluences}
              onUpload={handleUpload}
            />
            <SettingsDialog 
              open={isSettingsOpen} 
              onOpenChange={setIsSettingsOpen}
              user={user}
              onSave={handleSaveSettings}
            />
          </>
        )}

        <CommentSection 
          open={!!activeAnalysisId}
          onOpenChange={(open) => !open && setActiveAnalysisId(null)}
          analysisId={activeAnalysisId || ""}
          comments={comments}
          onAddComment={handleAddComment}
        />

        <AnalysisDetailView
          open={!!detailedAnalysis}
          onOpenChange={(open) => !open && setDetailedAnalysis(null)}
          analysis={detailedAnalysis}
          comments={comments}
          onAddComment={handleAddComment}
          onSaveAnnotations={handleSaveAnnotations}
        />

        <Toaster position="bottom-right" />
      </div>
    </ErrorBoundary>
  );
}
