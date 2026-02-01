import { useState } from "react";
import { useAnalyzeSentiment } from "@/hooks/use-sentiment";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function SentimentForm() {
  const [text, setText] = useState("");
  const { mutate, isPending, data: result, reset } = useAnalyzeSentiment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    mutate({ text });
  };

  const handleReset = () => {
    setText("");
    reset();
  };

  const isPositive = result?.sentiment === "Positive";

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden shadow-2xl border-0 ring-1 ring-black/5 dark:ring-white/10 bg-card/50 backdrop-blur-sm">
      <div className="p-8 md:p-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label 
              htmlFor="tweet-input" 
              className="text-sm font-medium text-muted-foreground uppercase tracking-wider"
            >
              Enter Text to Analyze
            </label>
            <div className="relative group">
              <Textarea
                id="tweet-input"
                placeholder="Type something here (e.g., 'I absolutely love this new feature!')"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[160px] text-lg p-6 rounded-2xl border-2 border-muted bg-background/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all resize-none shadow-inner"
                disabled={isPending}
              />
              <div className="absolute bottom-4 right-4 text-xs text-muted-foreground font-medium pointer-events-none bg-background/80 backdrop-blur px-2 py-1 rounded-md">
                {text.length} chars
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              type="submit"
              disabled={isPending || !text.trim()}
              className={cn(
                "flex-1 h-14 text-lg font-semibold rounded-xl transition-all shadow-lg hover:shadow-primary/25",
                isPending ? "opacity-80" : "hover:-translate-y-0.5 active:translate-y-0"
              )}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Analyze Sentiment
                </>
              )}
            </Button>

            {result && (
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="h-14 w-14 rounded-xl border-2 hover:bg-muted transition-colors"
                title="Clear and start over"
              >
                <RefreshCw className="h-5 w-5 text-muted-foreground" />
              </Button>
            )}
          </div>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            className={cn(
              "border-t-2",
              isPositive ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"
            )}
          >
            <div className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-6">
                <div 
                  className={cn(
                    "flex h-20 w-20 items-center justify-center rounded-2xl shadow-inner text-5xl",
                    isPositive ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"
                  )}
                >
                  {isPositive ? "😊" : "😞"}
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    Detected Sentiment
                  </h3>
                  <div className={cn(
                    "text-3xl font-bold tracking-tight flex items-center gap-2",
                    isPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {result.sentiment}
                    {isPositive ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <AlertCircle className="h-6 w-6" />
                    )}
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto min-w-[200px] bg-background/50 rounded-xl p-4 border shadow-sm">
                <div className="flex justify-between text-sm mb-2 font-medium">
                  <span>Confidence Score</span>
                  <span className="text-foreground">{Math.round(result.confidence * 100)}%</span>
                </div>
                <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.confidence * 100}%` }}
                    transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      isPositive ? "bg-green-500" : "bg-red-500"
                    )}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
