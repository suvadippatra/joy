import React from 'react';

export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex-1 w-full max-w-full min-w-0 flex flex-col">
      {children}
    </div>
  );
};

