"use client";

import { motion } from "framer-motion";
import { Download, Search, LayoutGrid, Info, CheckCircle2, ChevronRight, Smartphone } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-brand-50 dark:bg-slate-950">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-100/50 to-transparent dark:from-brand-900/10 z-0" />
        
        {/* Animated Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-5%] left-[-10%] w-[20rem] h-[20rem] md:w-[30rem] md:h-[30rem] bg-brand-400/40 dark:bg-brand-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-[60px] md:blur-[80px] opacity-70 animate-blob"></div>
          <div className="absolute top-[20%] right-[-10%] w-[20rem] h-[20rem] md:w-[30rem] md:h-[30rem] bg-emerald-400/40 dark:bg-emerald-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-[60px] md:blur-[80px] opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-10%] left-[10%] w-[20rem] h-[20rem] md:w-[30rem] md:h-[30rem] bg-teal-400/40 dark:bg-teal-600/20 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-[60px] md:blur-[80px] opacity-70 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Hero Text */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 text-sm font-medium mb-6">
                <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse"></span>
                Now available for Android
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight">
                Discover Better. <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-700">Eat Smarter.</span>
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed max-w-lg">
                HealthyPick helps you discover healthier packaged foods, understand what you're eating, explore nutrition information, and make smarter choices.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href="https://github.com/shivam-kumar-emf-portrait/healthypick/releases/latest/download/healthypick.apk"
                  className="inline-flex justify-center items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-xl shadow-brand-500/20 hover:scale-105"
                >
                  <Download size={24} />
                  Download for Android
                </a>
                <a 
                  href="#how-it-works"
                  className="inline-flex justify-center items-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-sm border border-slate-200 dark:border-slate-700"
                >
                  Explore Features
                </a>
              </div>
            </motion.div>

            {/* Hero Visual (Mockup) */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1, y: [0, -15, 0] }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.2 },
                scale: { duration: 0.8, delay: 0.2 },
                y: { repeat: Infinity, duration: 6, ease: "easeInOut" }
              }}
              className="relative lg:h-[600px] flex justify-center items-center perspective-1000"
            >
              {/* Main Phone Mockup Placeholder */}
              <div className="relative w-[280px] h-[580px] bg-slate-900 rounded-[2.5rem] shadow-2xl border-[8px] border-slate-800 overflow-hidden z-20 flex items-center justify-center">
                <div className="absolute inset-0 bg-slate-800 animate-pulse flex flex-col items-center justify-center text-slate-500 text-center p-4">
                  <Smartphone size={48} className="mb-4 opacity-50" />
                  <p className="text-sm font-medium uppercase tracking-widest">[App Screenshot Placeholder]</p>
                </div>
              </div>

              {/* Floating Element 1 */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute top-20 -left-12 glass p-4 rounded-2xl shadow-xl z-30 hidden md:block"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                    <CheckCircle2 className="text-brand-600" size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">Excellent Choice</div>
                    <div className="text-xs text-slate-500">Score: 92/100</div>
                  </div>
                </div>
              </motion.div>

              {/* Floating Element 2 */}
              <motion.div 
                animate={{ y: [0, 15, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-32 -right-8 glass p-4 rounded-2xl shadow-xl z-30 hidden md:block"
              >
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nutrition Facts</div>
                <div className="space-y-2">
                  <div className="flex justify-between gap-8 text-sm">
                    <span className="text-slate-600 dark:text-slate-300">Calories</span>
                    <span className="font-bold text-slate-900 dark:text-white">120</span>
                  </div>
                  <div className="flex justify-between gap-8 text-sm">
                    <span className="text-slate-600 dark:text-slate-300">Protein</span>
                    <span className="font-bold text-slate-900 dark:text-white">8g</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How HealthyPick Works</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              A simple, smart way to upgrade your pantry and make better dietary choices without the confusion.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Search, title: "Discover", desc: "Browse curated healthy packaged foods tailored to your needs." },
              { icon: LayoutGrid, title: "Explore", desc: "Dive into specific categories like snacks, drinks, and pantry staples." },
              { icon: Info, title: "Understand", desc: "Read simplified, smart nutrition facts without the jargon." },
              { icon: CheckCircle2, title: "Choose", desc: "Buy the better option seamlessly with direct product links." }
            ].map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
              >
                <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/50 rounded-xl flex items-center justify-center mb-6">
                  <step.icon className="text-brand-600 dark:text-brand-400" size={24} />
                </div>
                <div className="absolute top-6 right-6 text-4xl font-black text-slate-200 dark:text-slate-800 opacity-50">
                  0{idx + 1}
                </div>
                <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-900 dark:text-white">Smart Nutrition Breakdown</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                Stop guessing what's in your food. HealthyPick breaks down complex nutritional labels into easy-to-understand insights. Instantly know if a product is a good fit for your diet.
              </p>
              <ul className="space-y-4">
                {['Clear calorie & macro breakdowns', 'Ingredient transparency', 'Health scores and alternatives'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="text-brand-500" size={20} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative h-[400px] rounded-3xl overflow-hidden bg-slate-200 dark:bg-slate-800 shadow-2xl flex items-center justify-center border border-slate-300 dark:border-slate-700"
            >
               <div className="flex flex-col items-center justify-center text-slate-500 text-center p-8">
                  <Info size={48} className="mb-4 opacity-50" />
                  <p className="text-sm font-medium uppercase tracking-widest">[Product Detail Placeholder]</p>
                </div>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative h-[400px] rounded-3xl overflow-hidden bg-slate-200 dark:bg-slate-800 shadow-2xl flex items-center justify-center border border-slate-300 dark:border-slate-700 lg:order-1 order-2"
            >
               <div className="flex flex-col items-center justify-center text-slate-500 text-center p-8">
                  <Search size={48} className="mb-4 opacity-50" />
                  <p className="text-sm font-medium uppercase tracking-widest">[AI Chat / Categories Placeholder]</p>
                </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:order-2 order-1"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-900 dark:text-white">AI-Powered Discovery</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                Have a question about a specific ingredient? Our smart assistant is built right in to help you navigate your food choices and discover new favorites.
              </p>
              <ul className="space-y-4">
                {['Ask nutritional questions', 'Get personalized recommendations', 'Explore categorized dietary options'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="text-brand-500" size={20} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

        </div>
      </section>

      {/* App Showcase Carousel Placeholder */}
      <section id="showcase" className="py-24 bg-white dark:bg-slate-950 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Beautifully Designed.</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-16">
            A premium mobile experience built to make healthy eating effortless.
          </p>
          
          <div className="flex justify-start md:justify-center gap-6 md:gap-8 overflow-x-auto pb-8 snap-x px-4 md:px-0 scrollbar-hide">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="snap-center shrink-0 w-[260px] h-[560px] bg-slate-100 dark:bg-slate-900 rounded-[2rem] border-[6px] border-slate-200 dark:border-slate-800 flex items-center justify-center">
                <div className="text-center text-slate-400 p-4">
                  <Smartphone size={32} className="mx-auto mb-2 opacity-50" />
                  <span className="text-xs font-bold uppercase tracking-widest">Screen {item}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden bg-brand-600 dark:bg-brand-900">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Ready to make smarter food choices?
          </h2>
          <p className="text-xl text-brand-100 mb-10 max-w-2xl mx-auto">
            Join the community discovering better packaged foods. Download HealthyPick for Android today.
          </p>
          <a 
            href="https://github.com/shivam-kumar-emf-portrait/healthypick/releases/latest/download/healthypick.apk"
            className="inline-flex justify-center items-center gap-2 bg-white text-brand-700 hover:bg-brand-50 px-8 py-4 rounded-full text-lg font-bold transition-all shadow-xl hover:scale-105"
          >
            <Download size={24} />
            Download HealthyPick for Android
          </a>
        </div>
      </section>

    </div>
  );
}
