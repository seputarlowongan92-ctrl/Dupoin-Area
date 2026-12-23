import React from 'react';

interface WalletLayoutProps {
  children: React.ReactNode;
}

const WalletLayout: React.FC<WalletLayoutProps> = ({ children }) => {
  return (
    <div className="container mx-auto">
      <div className="mb-5 bg-white border border-gray-200 p-5 sm:p-6 rounded-lg shadow-sm">
        {/* IDR Wallet Title */}
        <h2 className="text-[26px] text-[#3F4A54] font-normal tracking-tight leading-tight">IDR Wallet</h2>
        
        {/* Breadcrumb Bar */}
        <div className="bg-[#DCE1E7] px-4 py-2.5 rounded flex items-center text-[13px] text-[#5C6773] font-normal mt-4 w-full">
          <svg
            className="w-3.5 h-3.5 mr-2 text-[#45545C] shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 3a9 9 0 0 0-9 9c0 2.75 1.24 5.21 3.19 6.86.39.33.97.05.97-.46v-.02c0-.25-.11-.49-.31-.65A7.01 7.01 0 0 1 5 12a7 7 0 1 1 14 0 7.01 7.01 0 0 1-1.85 4.73c-.2.16-.31.4-.31.65v.02c0 .51.58.79.97.46A8.98 8.98 0 0 0 21 12a9 9 0 0 0-9-9zm0 6a1 1 0 0 0-.96.72l-1.5 5a1 1 0 1 0 1.92.56l1.5-5A1 1 0 0 0 12 9z" />
          </svg>
          <span>Home</span> 
          <span className="mx-2 text-[#8C96A0]">&gt;</span> 
          <span className="text-[#5C6773]">IDR Wallet</span>
        </div>
      </div>
      
      {children}
    </div>
  );
};

export default WalletLayout;