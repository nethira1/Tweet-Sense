import { SentimentForm } from "@/components/SentimentForm";
import { motion } from "framer-motion";
import { Twitter } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-4xl mx-auto z-10 flex flex-col gap-12">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-primary/5 mb-4">
            <Twitter className="w-8 h-8 text-primary fill-primary/10" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            <span className="text-foreground">Tweet</span>
            <span className="text-primary">Sense</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover the emotional tone of any text instantly using our advanced 
            <span className="text-foreground font-medium mx-1">Natural Language Processing</span> 
            engine.
          </p>
        </motion.div>

        {/* Main Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <SentimentForm />
        </motion.div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center py-6"
        >
          <div className="inline-block px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 text-sm text-muted-foreground">
            Built by <span className="font-semibold text-foreground">Nethira M</span> — NLP Project
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
