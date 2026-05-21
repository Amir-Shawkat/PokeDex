import React from 'react';

/**
 * A beautiful spinning and pulsing Pokeball loader.
 * @param {string} size - 'sm', 'md', 'lg'
 * @param {boolean} fullscreen - whether to display as a full screen loader overlay
 */
const Loader = ({ size = 'md', fullscreen = false }) => {
  const sizeClasses = {
    sm: 'w-12 h-12 border-[3px]',
    md: 'w-20 h-20 border-[5px]',
    lg: 'w-32 h-32 border-[8px]',
  };

  const buttonSizeClasses = {
    sm: 'w-4 h-4 border-[2px]',
    md: 'w-6 h-6 border-[3px]',
    lg: 'w-10 h-10 border-[5px]',
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;
  const currentButtonSize = buttonSizeClasses[size] || buttonSizeClasses.md;

  const content = (
    <div className="flex flex-col items-center justify-center gap-4 animate-fade-in">
      {/* Pokeball outer container */}
      <div 
        className={`${currentSize} relative rounded-full border-slate-900 bg-white overflow-hidden animate-spin shadow-lg`}
        style={{ animationDuration: '1.2s' }}
      >
        {/* Red Top Half */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-red-500 border-b-[3px] border-slate-900"></div>
        
        {/* Center line (implied by border-b of red and top of white, but we add detail) */}
        
        {/* White Bottom Half (already white via bg-white) */}

        {/* Center Button Outer Ring */}
        <div 
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-slate-900 bg-slate-900 flex items-center justify-center`}
          style={{ 
            width: size === 'sm' ? '18px' : size === 'md' ? '28px' : '44px',
            height: size === 'sm' ? '18px' : size === 'md' ? '28px' : '44px',
          }}
        >
          {/* Inner White Button */}
          <div className={`${currentButtonSize} rounded-full bg-white border-slate-900 shadow-inner animate-pulse`}></div>
        </div>
      </div>
      
      {/* Loading Text */}
      {size !== 'sm' && (
        <p className="text-slate-500 dark:text-slate-400 font-semibold tracking-wider animate-pulse text-sm">
          Gotta Catch 'Em All...
        </p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md">
        {content}
      </div>
    );
  }

  return <div className="py-12 flex items-center justify-center w-full">{content}</div>;
};

export default Loader;
