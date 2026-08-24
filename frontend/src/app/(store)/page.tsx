'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, ShieldCheck, Zap } from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error('Failed to load data', err);
      }
    };
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="bg-gray-50/30 pt-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/80 pointer-events-none" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-40 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100/50 border border-emerald-200/50 text-emerald-800 font-semibold text-sm mb-8">
              <SparkleIcon /> The New Standard in Grocery Shopping
            </div>
            
            <h1 className="text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1]">
              Eat better without <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">reading the fine print.</span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              We analyze millions of ingredients and nutritional labels so you don't have to. Discover honestly healthy packaged foods curated by our AI.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/categories" className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group">
                Explore Foods <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="bg-white text-slate-700 border-2 border-slate-100 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-50 hover:border-slate-200 transition-all shadow-sm">
                How it Works
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-20 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: Leaf, title: 'Clean Ingredients', desc: 'Every product is strictly vetted to ensure zero harmful additives or synthetic colors.' },
              { icon: ShieldCheck, title: 'Verified Nutrition', desc: 'No more misleading labels. We break down the exact macros and sugar content.' },
              { icon: Zap, title: 'AI Recommendations', desc: 'Tell our AI assistant your health goals and get personalized snack suggestions instantly.' }
            ].map((feat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="flex flex-col items-center text-center p-6 rounded-3xl bg-slate-50/50 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100"
              >
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 text-emerald-600">
                  <feat.icon size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feat.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Trending Picks</h2>
            <p className="text-slate-500 mt-2 text-lg">The highest rated healthy snacks right now.</p>
          </div>
          <Link href="/products" className="hidden sm:flex text-emerald-600 font-semibold items-center gap-1 hover:gap-2 transition-all">
            View All <ArrowRight size={20} />
          </Link>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {products.slice(0, 8).map((product: any) => (
            <motion.div key={product.id} variants={itemVariants} className="group bg-white rounded-3xl shadow-sm hover:shadow-xl border border-gray-100/50 overflow-hidden transition-all duration-300">
              <div className="aspect-square bg-slate-50/50 p-8 relative flex items-center justify-center">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-t from-black/5 to-transparent transition-opacity" />
                {product.images?.[0] ? (
                  <img src={product.images[0].url} alt={product.name} className="object-contain h-full w-full group-hover:scale-110 transition-transform duration-500 ease-out drop-shadow-sm mix-blend-multiply" />
                ) : (
                  <div className="text-gray-300 font-medium">No Image</div>
                )}
              </div>
              <div className="p-6 relative bg-white">
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100 text-xs font-bold text-emerald-600 uppercase tracking-widest">
                  {product.brand}
                </div>
                <h3 className="font-bold text-lg text-slate-900 mt-2 mb-4 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">{product.name}</h3>
                <Link href={`/product/${product.id}`} className="block w-full text-center bg-slate-900 text-white px-4 py-3 rounded-xl font-semibold hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/25 transition-all">
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 1L12.5 8.5L20 11L12.5 13.5L10 21L7.5 13.5L0 11L7.5 8.5L10 1Z" fill="currentColor"/>
      <path d="M20 18L21 20.5L23.5 21.5L21 22.5L20 25L19 22.5L16.5 21.5L19 20.5L20 18Z" fill="currentColor"/>
    </svg>
  );
}
