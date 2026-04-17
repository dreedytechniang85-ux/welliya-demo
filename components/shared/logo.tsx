import React from "react";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ className = "", size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 28, text: "text-lg" },
    md: { icon: 36, text: "text-xl" },
    lg: { icon: 48, text: "text-3xl" },
  };

  const s = sizes[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Icône : un bouclier avec un cœur (santé + protection) */}
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bouclier */}
        <path
          d="M24 4L6 12V22C6 33.1 13.8 43.2 24 46C34.2 43.2 42 33.1 42 22V12L24 4Z"
          fill="url(#shield-gradient)"
          stroke="#065F46"
          strokeWidth="1.5"
        />
        {/* Cœur au centre */}
        <path
          d="M24 34L21.2 31.4C15.6 26.4 12 23.1 12 19.2C12 16.1 14.4 13.6 17.4 13.6C19.1 13.6 20.7 14.4 21.8 15.6L24 18L26.2 15.6C27.3 14.4 28.9 13.6 30.6 13.6C33.6 13.6 36 16.1 36 19.2C36 23.1 32.4 26.4 26.8 31.4L24 34Z"
          fill="white"
          fillOpacity="0.95"
        />
        {/* Croix médicale subtile */}
        <rect x="22.5" y="18" width="3" height="10" rx="1" fill="#0D9668" fillOpacity="0.6" />
        <rect x="19.5" y="21.5" width="9" height="3" rx="1" fill="#0D9668" fillOpacity="0.6" />
        <defs>
          <linearGradient id="shield-gradient" x1="6" y1="4" x2="42" y2="46">
            <stop stopColor="#0D9668" />
            <stop offset="0.5" stopColor="#047857" />
            <stop offset="1" stopColor="#065F46" />
          </linearGradient>
        </defs>
      </svg>
      {showText && (
        <span className={`font-display font-bold tracking-tight text-weliya-primary-700 ${s.text}`}>
          WELIYA
        </span>
      )}
    </div>
  );
}
