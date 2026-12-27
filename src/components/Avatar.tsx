import React, { useState } from 'react';
import { getInitials } from '../services/repository';

interface AvatarProps {
  name: string;
  src?: string | null;
  gradient?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  gradient = 'from-blue-600 to-violet-700',
  size = 'md',
  ring = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const inner = (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold text-white bg-gradient-to-br ${gradient} ${SIZE_CLASSES[size]} ${className}`}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="tracking-tight select-none">
          {getInitials(name)}
        </span>
      )}
    </div>
  );

  if (!ring) return inner;

  return (
    <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#3B82F6] via-[#6366F1] to-[#7C3AED] shrink-0">
      <div className="p-[2px] rounded-full bg-[#060A18]">{inner}</div>
    </div>
  );
};
