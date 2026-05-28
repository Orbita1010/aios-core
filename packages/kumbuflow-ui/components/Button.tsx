import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  disabled,
  className = '',
  ...props
}) => {
  const baseClasses = 'kf-btn';
  
  const variantClasses = {
    primary: 'kf-btn-primary',
    secondary: 'kf-btn-secondary',
    danger: 'kf-btn-danger',
    success: 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_4px_14px_-3px_rgba(16,185,129,0.4)] hover:shadow-[0_6px_20px_-3px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 active:scale-96',
  };

  const sizeClasses = {
    sm: 'text-xs py-1.5 px-3.5 rounded-lg',
    md: 'py-2.5 px-5',
    lg: 'text-base py-3 px-6 rounded-xl',
  };

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>A processar...</span>
        </span>
      ) : children}
    </button>
  );
};
