'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        setCategories(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-slate-500">Loading categories...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pt-28 px-4 pb-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Browse by Category
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Find exactly what you're looking for, vetted for the highest nutritional standards.
          </p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {categories.map((cat: any, i) => (
            <Link key={cat.id} href={`/categories/${cat.id}`}>
              <motion.div 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-200 transition-all text-center group cursor-pointer"
              >
                <div className="inline-flex bg-emerald-50 p-4 rounded-2xl text-emerald-600 mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Leaf size={32} />
                </div>
                <h3 className="font-bold text-xl text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {cat.name}
                </h3>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
