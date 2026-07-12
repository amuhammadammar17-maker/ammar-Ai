import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowRight, Bot, Zap, Shield, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navbar */}
      <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Ammar AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/sign-up" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring h-9 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-4 pt-24 pb-32">
        <div className="max-w-[800px] mx-auto text-center relative z-10">
          {/* Decorative background blur */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] pointer-events-none -z-10" />
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted border border-border/50 text-sm font-medium text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>The intelligent workspace for your thoughts</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1] animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150 fill-mode-both">
            Think out loud with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Ammar AI</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-12 max-w-[600px] mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-both">
            A fast, focused personal command center. Draft ideas, get quick answers, and refine your thinking in a beautifully crafted environment.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-500 fill-mode-both">
            <Link href="/sign-up" className="inline-flex items-center justify-center whitespace-nowrap rounded-xl text-base font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring h-14 px-8 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl hover:-translate-y-0.5 w-full sm:w-auto gap-2">
              Start Chatting for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-40 grid md:grid-cols-3 gap-8 max-w-[1000px] mx-auto">
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Lightning Fast</h3>
            <p className="text-muted-foreground leading-relaxed">
              No bloated features, no slow load times. Built for speed so you can capture your thoughts the moment they happen.
            </p>
          </div>
          
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6">
              <Bot className="w-6 h-6 text-purple-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Intelligent Responses</h3>
            <p className="text-muted-foreground leading-relaxed">
              Powered by advanced models to help you draft, brainstorm, and problem-solve with high-quality, nuanced answers.
            </p>
          </div>
          
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-amber-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Private & Secure</h3>
            <p className="text-muted-foreground leading-relaxed">
              Your conversations are yours. Secure authentication and private workspaces keep your ideas protected.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}