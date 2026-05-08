import React from 'react';

export const SkeletonCard = () => (
  <div className="bg-white rounded-xl shadow-sm border overflow-hidden animate-pulse">
    <div className="h-40 bg-gray-200"></div>
    <div className="p-5 space-y-4">
      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 rounded"></div>
        <div className="h-3 bg-gray-200 rounded w-5/6"></div>
      </div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
      </div>
    </div>
  </div>
);

export const SkeletonList = () => (
  <div className="space-y-4 animate-pulse">
    {[1, 2, 3].map(i => (
      <div key={i} className="h-16 bg-gray-100 rounded-lg"></div>
    ))}
  </div>
);

export const SkeletonHero = () => (
  <div className="bg-white rounded-2xl shadow-sm border p-8 flex flex-col md:flex-row gap-8 mb-8 animate-pulse">
    <div className="w-full md:w-1/3 bg-gray-200 rounded-xl aspect-video md:aspect-auto"></div>
    <div className="flex-1 space-y-4">
      <div className="h-10 bg-gray-200 rounded w-2/3"></div>
      <div className="h-20 bg-gray-200 rounded w-full"></div>
      <div className="flex items-center space-x-4">
        <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
          <div className="h-3 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
      <div className="h-12 bg-gray-200 rounded w-40 mt-4"></div>
    </div>
  </div>
);
