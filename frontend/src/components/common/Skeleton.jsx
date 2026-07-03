import React from 'react';

export const SkeletonCard = () => {
  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3 animate-pulse">
      <div className="w-full aspect-square bg-slate-800 rounded-2xl"></div>
      <div className="h-4 bg-slate-800 rounded-full w-2/3"></div>
      <div className="h-3 bg-slate-800 rounded-full w-1/2"></div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-5 bg-slate-800 rounded-full w-1/4"></div>
        <div className="h-8 bg-slate-800 rounded-xl w-1/3"></div>
      </div>
    </div>
  );
};

export const SkeletonGrid = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

export const SkeletonDetail = () => {
  return (
    <div className="p-4 space-y-6 animate-pulse">
      <div className="w-full aspect-[4/3] bg-slate-800 rounded-3xl"></div>
      <div className="space-y-2">
        <div className="h-6 bg-slate-800 rounded-full w-3/4"></div>
        <div className="h-4 bg-slate-800 rounded-full w-1/3"></div>
      </div>
      <div className="h-8 bg-slate-800 rounded-full w-1/4"></div>
      <div className="h-20 bg-slate-800 rounded-2xl w-full"></div>
      <div className="space-y-3">
        <div className="h-4 bg-slate-800 rounded-full w-1/2"></div>
        <div className="h-10 bg-slate-800 rounded-2xl w-full"></div>
      </div>
    </div>
  );
};
