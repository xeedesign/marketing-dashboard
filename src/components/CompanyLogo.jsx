import React from 'react';
import { getContrastText } from '../utils/color';

/**
 * Renders a company's uploaded/linked logo or a crisp monogram badge
 * using the company's custom brand color.
 */
export default function CompanyLogo({
  name = 'Client',
  logoUrl = '',
  brandColor = '#084C54',
  size = 'md',
  className = '',
}) {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-16 h-16 text-xl',
  };

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'XD';

  if (logoUrl) {
    return (
      <div
        className={`${sizes[size] || sizes.md} rounded-xl overflow-hidden bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-xs ${className}`}
      >
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="w-full h-full object-contain p-1"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} rounded-xl flex items-center justify-center font-bold tracking-tight shrink-0 shadow-xs ${className}`}
      style={{
        backgroundColor: brandColor,
        color: getContrastText(brandColor),
      }}
      title={name}
    >
      {initials}
    </div>
  );
}
