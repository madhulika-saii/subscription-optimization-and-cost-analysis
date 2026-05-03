import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-[calc(100vh-73px)] bg-slate-50 dark:bg-slate-900 relative overflow-hidden flex flex-col justify-center transition-colors duration-300">
      
      {/* Background Image Container with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-50 dark:from-slate-900 via-slate-50/90 dark:via-slate-900/90 to-transparent z-10 w-full md:w-2/3"></div>
        {/* We assume the user places the image at /hero-bg.jpg */}
        <div 
          className="absolute right-0 top-0 w-full md:w-3/4 h-full bg-cover bg-right bg-no-repeat z-0 opacity-90 md:opacity-100"
          style={{ backgroundImage: 'url("/hero-bg.png")' }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 dark:from-slate-900 via-transparent to-transparent z-10 h-full"></div>
      </div>

      <div className="container mx-auto px-4 py-16 relative z-20 flex flex-col md:flex-row items-center">
        {/* Left Content Area */}
        <div className="w-full md:w-1/2 lg:w-5/12 pr-0 md:pr-8 pt-10 md:pt-0">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-semibold text-sm mb-6 border border-blue-200 dark:border-blue-800">
            Micro-SaaS for Subscription Management
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">
            Take Control of Your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              Subscriptions
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
            Track, analyze, and reduce your monthly expenses in one place. Stop paying for services you don't use and never get surprised by a renewal again.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <Link to="/register" className="btn-primary text-center px-8 text-lg flex items-center justify-center gap-2">
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-3 px-8 rounded-lg transition-all text-center">
              Sign In
            </Link>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Track unlimited subscriptions
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Beautiful expense analytics
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Never miss a renewal date
            </div>
          </div>
        </div>
        
        {/* Right Side (Intentionally kept mostly empty to let the background hero image shine) */}
        <div className="w-full md:w-1/2 lg:w-7/12 mt-16 md:mt-0 hidden md:block">
           {/* Spacer to force layout. The background image acts as the content here. */}
        </div>
      </div>
    </div>
  );
};

export default Landing;
