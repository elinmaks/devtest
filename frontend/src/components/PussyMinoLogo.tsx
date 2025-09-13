import React from 'react';

interface PussyMinoLogoProps {
  className?: string;
}

const PussyMinoLogo: React.FC<PussyMinoLogoProps> = ({ className }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="M 20,80 C 20,20 80,20 80,80 S 20,80 20,80 Z" />
    </svg>
  );
};

export default PussyMinoLogo;
