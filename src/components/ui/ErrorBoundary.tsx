import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("View error boundary caught:", error, info.componentStack);
  }

  componentDidUpdate(prevProps: Props): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-crit/30 bg-surface px-6 py-16 text-center">
        <div className="mb-3 rounded-full border border-crit/30 bg-crit/10 p-3 text-crit">
          <AlertTriangle size={22} />
        </div>
        <h2 className="text-base font-semibold text-ink">Something went wrong rendering this view</h2>
        <p className="mt-1 max-w-md text-xs text-muted">{this.state.error.message}</p>
        <div className="mt-5 flex gap-2">
          <Button variant="primary" onClick={() => this.setState({ error: null })}>
            <RotateCcw size={14} /> Retry view
          </Button>
          <Button onClick={() => window.location.reload()}>Reload app</Button>
        </div>
      </div>
    );
  }
}
