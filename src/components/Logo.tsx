import React from 'react';

interface LogoProps {
  className?: string;
}

export default function Logo({ className }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 512 512" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      {/* Arrows */}
      <path 
        d="M100 412L412 100M100 100L412 412" 
        stroke="#FFD700" 
        strokeWidth="20" 
        strokeLinecap="round"
      />
      {/* Arrow Heads */}
      <path d="M412 100L380 100L412 132V100Z" fill="#FFD700" />
      <path d="M100 100L132 100L100 132V100Z" fill="#FFD700" />
      
      {/* Shield */}
      <path 
        d="M256 60L120 120V260C120 360 256 452 256 452C256 452 392 360 392 260V120L256 60Z" 
        fill="#FFD700"
      />
      
      {/* Stylized H */}
      <path 
        d="M200 180V332M312 180V332M200 256H312" 
        stroke="black" 
        strokeWidth="32" 
        strokeLinecap="round"
      />
    </svg>
  );
}
