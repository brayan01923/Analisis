import * as React from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Algo salió mal.";
      try {
        const parsedError = JSON.parse(this.state.error?.message || "{}");
        if (parsedError.error?.includes("Missing or insufficient permissions")) {
          errorMessage = "No tienes permisos para realizar esta acción o ver estos datos.";
        }
      } catch (e) {
        // Not a JSON error
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
          <div className="max-w-md w-full bg-card p-8 rounded-2xl shadow-xl border border-border text-center space-y-6">
            <div className="inline-flex p-4 rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">¡Ups! Error de Aplicación</h2>
              <p className="text-muted-foreground">
                {errorMessage}
              </p>
            </div>
            <Button 
              className="w-full gap-2" 
              onClick={() => window.location.reload()}
            >
              <RefreshCcw className="w-4 h-4" />
              Recargar Aplicación
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
