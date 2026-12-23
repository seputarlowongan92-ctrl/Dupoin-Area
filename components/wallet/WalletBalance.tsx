import React from 'react';
import { useTransactions } from '../../context/TransactionContext';
import WalletLayout from './WalletLayout';

const SortArrows: React.FC = () => (
  <svg
    className="w-2.5 h-3 text-[#9AA5B1] shrink-0"
    viewBox="0 0 10 14"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M5 1L1.5 5h7L5 1zm0 12l3.5-4h-7L5 13z" />
  </svg>
);

const WalletBalance: React.FC = () => {
  const { balance } = useTransactions();
  const formattedBalance = balance.toLocaleString('en-US');

  return (
    <WalletLayout>
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm font-sans">
        {/* Dark Slate Header Bar matching screenshot */}
        <div className="bg-[#405163] px-5 py-4">
          <h3 className="text-white text-[22px] font-normal tracking-tight tabular-nums">
            Balance [Rp {formattedBalance}]
          </h3>
        </div>

        {/* Table Body */}
        <div className="px-5 sm:px-6 pt-12 sm:pt-16 pb-8 sm:pb-10">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-left">
              <thead>
                <tr className="bg-white text-[#52606D] text-xs font-semibold uppercase tracking-wide">
                  <th className="py-4 px-5 border border-gray-200">
                    <div className="flex items-center justify-between gap-2">
                      <span>AMOUNT</span>
                      <SortArrows />
                    </div>
                  </th>
                  <th className="py-4 px-5 border border-gray-200">
                    <div className="flex items-center justify-between gap-2">
                      <span>NOTE</span>
                      <SortArrows />
                    </div>
                  </th>
                  <th className="py-4 px-5 border border-gray-200">
                    <div className="flex items-center justify-between gap-2">
                      <span>STATUS</span>
                      <SortArrows />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-5 border border-gray-200 text-[14px] text-[#5C6773] tabular-nums whitespace-nowrap">
                    Rp {formattedBalance}
                  </td>
                  <td className="py-4 px-5 border border-gray-200 text-[14px] text-[#5C6773]">
                    {/* Kosong sesuai tampilan referensi */}
                  </td>
                  <td className="py-4 px-5 border border-gray-200 text-center whitespace-nowrap">
                    <span className="inline-block bg-[#05C389] text-white text-xs font-medium px-4 py-1.5 rounded-md shadow-xs">
                      Done
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </WalletLayout>
  );
};

export default WalletBalance;