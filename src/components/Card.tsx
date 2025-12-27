import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-white border border-slate-200 p-6 sm:p-8 ${className}`}>
      {children}
    </div>
  );
}

