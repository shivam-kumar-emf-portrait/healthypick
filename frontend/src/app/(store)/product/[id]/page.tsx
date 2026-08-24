'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';
import { ShoppingCart, CheckCircle, ExternalLink, Leaf } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);

  useEffect(() => {
    if (id) {
      api.get(`/products/${id}`).then((res) => {
        setProduct(res.data);
      }).catch((err) => {
        toast.error('Failed to load product details');
      });
    }
  }, [id]);

  if (!product) return <div className="p-20 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Image Section */}
          <div className="bg-gray-50 p-12 flex items-center justify-center border-r border-gray-100">
            {product.images?.[0] ? (
              <img src={product.images[0].url} alt={product.name} className="object-contain max-h-96 w-full mix-blend-multiply" />
            ) : (
              <div className="text-gray-300 font-medium">No Image Available</div>
            )}
          </div>

          {/* Details Section */}
          <div className="p-10 lg:p-14">
            <span className="text-sm font-bold text-green-600 tracking-wider uppercase mb-2 block">{product.brand}</span>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {product.tags?.map((tag: any) => (
                <span key={tag.id} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                  <Leaf size={12} /> {tag.name}
                </span>
              ))}
            </div>

            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Ingredients</h3>
              <p className="text-gray-600 bg-gray-50 p-4 rounded-lg border text-sm">{product.ingredients}</p>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Where to Buy</h3>
              <div className="space-y-3">
                {product.links?.length > 0 ? (
                  product.links.map((link: any) => (
                    <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between bg-gray-50 hover:bg-gray-100 p-4 rounded-xl border transition-colors group">
                      <span className="font-semibold text-gray-900">{link.storeName}</span>
                      <span className="text-sm text-green-600 font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Buy Now <ExternalLink size={16} />
                      </span>
                    </a>
                  ))
                ) : (
                  <div className="text-gray-500 bg-gray-50 p-4 rounded-lg border text-sm text-center">
                    Out of Stock
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
