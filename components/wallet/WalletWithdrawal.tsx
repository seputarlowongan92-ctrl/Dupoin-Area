import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTransactions } from '../../context/TransactionContext';
import { E_WALLET_OPTIONS, BANK_OPTIONS } from '../../constants';
import { TransactionStatus } from '../../types';
import WalletLayout from './WalletLayout';
import { 
  InformationCircleIcon, 
  XCircleIcon,
} from '@heroicons/react/24/solid';

const WalletWithdrawal: React.FC = () => {
  const { user, savedBankAccounts, addBankAccount } = useAuth();
  const { balance, withdraw, isLoadingTransactions, withdrawalHistory, accountMode } = useTransactions();
  
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<'bank' | 'e-wallet'>('bank');
  const [selectedAccountChoice, setSelectedAccountChoice] = useState<string>('');
  const [bankOrEwalletName, setBankOrEwalletName] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [accountHolderName, setAccountHolderName] = useState<string>('');
  const [saveToSettings, setSaveToSettings] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [historySearch, setHistorySearch] = useState<string>('');

  const isLowBalance = balance <= 0;
  const isAccountDeactivated = user ? user.isVerified === false : false;

  // Otomatis terisi jika ada rekening penarikan yang sudah tersimpan di Pengaturan.
  useEffect(() => {
    if (savedBankAccounts && savedBankAccounts.length > 0) {
      const primary = savedBankAccounts.find(a => a.isPrimary) || savedBankAccounts[0];
      if (primary) {
        setSelectedAccountChoice(`saved:${primary.id}`);
        setBankOrEwalletName(primary.bankName);
        setAccountNumber(primary.accountNumber);
        setAccountHolderName(primary.accountHolderName);
        const isEwallet = E_WALLET_OPTIONS.some(e => primary.bankName.toLowerCase().includes(e.toLowerCase()));
        setMethod(isEwallet ? 'e-wallet' : 'bank');
      }
    } else {
      setSelectedAccountChoice('');
      setBankOrEwalletName('');
      setAccountNumber('');
      setAccountHolderName('');
    }
  }, [savedBankAccounts]);

  const handleAccountChoiceChange = (choice: string) => {
    setSelectedAccountChoice(choice);
    setMessage(null);

    if (choice.startsWith('saved:')) {
      const accountId = choice.replace('saved:', '');
      const found = savedBankAccounts?.find(a => a.id === accountId);
      if (found) {
        setBankOrEwalletName(found.bankName);
        setAccountNumber(found.accountNumber);
        setAccountHolderName(found.accountHolderName);
        const isEwallet = E_WALLET_OPTIONS.some(e => found.bankName.toLowerCase().includes(e.toLowerCase()));
        setMethod(isEwallet ? 'e-wallet' : 'bank');
      }
    } else if (choice.startsWith('bank:')) {
      const bName = choice.replace('bank:', '');
      setBankOrEwalletName(bName);
      setMethod('bank');
      setAccountNumber('');
      setAccountHolderName('');
    } else if (choice.startsWith('ewallet:')) {
      const ewName = choice.replace('ewallet:', '');
      setBankOrEwalletName(ewName);
      setMethod('e-wallet');
      setAccountNumber('');
      setAccountHolderName('');
    } else {
      setBankOrEwalletName('');
      setAccountNumber('');
      setAccountHolderName('');
    }
  };

  const handleQuickSaveToSettings = async () => {
    if (!bankOrEwalletName.trim() || !accountNumber.trim() || !accountHolderName.trim()) {
      setMessage({ type: 'error', text: 'Lengkapi nama bank, nomor rekening, dan nama pemilik terlebih dahulu untuk menyimpan ke pengaturan.' });
      return;
    }
    const ok = await addBankAccount({
      bankName: bankOrEwalletName,
      accountNumber: accountNumber.trim(),
      accountHolderName: accountHolderName.trim().toUpperCase(),
      isPrimary: !savedBankAccounts || savedBankAccounts.length === 0,
    });
    if (ok) {
      setMessage({ type: 'success', text: 'Rekening berhasil disimpan ke Pengaturan Akun dan akan otomatis terisi untuk penarikan berikutnya!' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // CEK STATUS AKTIVASI AKUN: Jika akun dinonaktifkan, blokir penarikan!
    if (isAccountDeactivated) {
      setMessage({ type: 'error', text: 'Akun Belum Aktif Silahkan Hubungi Admin' });
      return;
    }
    
    if (accountMode === 'demo') {
      setMessage({ type: 'error', text: 'Penarikan tidak dapat dilakukan pada mode Demo.' });
      return;
    }

    if (!bankOrEwalletName.trim()) {
      setMessage({ type: 'error', text: 'Silakan pilih tujuan bank atau e-wallet penarikan.' });
      return;
    }

    if (!accountNumber.trim()) {
      setMessage({ type: 'error', text: 'Nomor rekening atau nomor e-wallet tidak boleh kosong.' });
      return;
    }

    if (!accountHolderName.trim()) {
      setMessage({ type: 'error', text: 'Nama pemilik rekening tidak boleh kosong.' });
      return;
    }

    const numAmount = parseFloat(amount.replace(/\D/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      setMessage({ type: 'error', text: 'Masukkan jumlah penarikan yang valid.' });
      return;
    }

    if (numAmount < 10000) {
      setMessage({ type: 'error', text: 'Jumlah penarikan minimal Rp 10.000.' });
      return;
    }

    if (numAmount > balance) {
      setMessage({ type: 'error', text: 'Saldo tidak mencukupi untuk melakukan penarikan.' });
      return;
    }

    if (saveToSettings && !selectedAccountChoice.startsWith('saved:')) {
      await addBankAccount({
        bankName: bankOrEwalletName,
        accountNumber: accountNumber.trim(),
        accountHolderName: accountHolderName.trim().toUpperCase(),
        isPrimary: !savedBankAccounts || savedBankAccounts.length === 0,
      });
    }

    const fullMethodName = method === 'bank' ? `Bank (${bankOrEwalletName})` : `E-Wallet (${bankOrEwalletName})`;
    const result = await withdraw(numAmount, fullMethodName, bankOrEwalletName, accountNumber, accountHolderName);

    if (result.success) {
      const trxId = result.transactionId || ('WD-' + Date.now());
      setMessage({ 
        type: 'success', 
        text: `Withdrawal IDR Balance no ${trxId} has been successfully, please wait we will process your withdrawal.` 
      });
      setAmount('');
    } else {
      setMessage({ type: 'error', text: result.message || 'Penarikan gagal diproses.' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formatAccountNumberDisplay = (raw: string): string => {
    if (!raw) return '';
    const clean = raw.trim();
    if (clean.includes('-') || clean.includes(' ')) return clean;
    // Format dalam kelompok 4 digit dengan tanda hubung persis seperti di gambar
    return clean.replace(/(\d{4})(?=\d)/g, '$1-');
  };

  const formatAccountNumberSpaces = (raw: string): string => {
    if (!raw) return '';
    const digits = raw.replace(/\s+/g, '').replace(/-/g, '');
    if (!digits) return raw.trim();
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  // Filter history based on search
  const filteredHistory = withdrawalHistory.filter(wd => {
    if (!historySearch.trim()) return true;
    const lower = historySearch.toLowerCase();
    return (
      wd.id.toLowerCase().includes(lower) ||
      (wd.accountNumber && wd.accountNumber.toLowerCase().includes(lower)) ||
      (wd.bankOrEwalletName && wd.bankOrEwalletName.toLowerCase().includes(lower)) ||
      (wd.accountHolderName && wd.accountHolderName.toLowerCase().includes(lower)) ||
      wd.amount.toString().includes(lower)
    );
  });

  const isSavedAccountSelected = selectedAccountChoice.startsWith('saved:');

  return (
    <WalletLayout>
      {/* Peringatan jika akun dinonaktifkan */}
      {isAccountDeactivated && (
        <div className="bg-[#F20D16]/10 border border-[#F20D16]/30 text-[#D10B12] p-4 rounded-xl font-bold text-sm mb-5 flex items-center gap-3 shadow-sm">
          <XCircleIcon className="w-6 h-6 text-[#F20D16] shrink-0" />
          <div>
            <p className="font-extrabold text-base">Akun Belum Aktif Silahkan Hubungi Admin</p>
            <p className="font-normal text-xs text-[#89939D] mt-0.5">
              Akun Anda saat ini dinonaktifkan oleh administrator. Fitur penarikan dana sementara tidak dapat digunakan.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* ================= LEFT COLUMN: WITHDRAWAL FORM (5 cols) ================= */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            {/* Header strictly matching screenshot */}
            <div className="px-5 py-4 border-b border-gray-200">
              <h3 className="text-[#3F4A54] text-[22px] font-normal tracking-tight">Withdrawal</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              
              {/* Feedback Banner inside card right below header (matching screenshot) */}
              {message && message.type === 'success' && (
                <div className="bg-[#05C389] text-white px-4 py-3.5 rounded-md font-normal text-[14px] leading-relaxed shadow-xs">
                  {message.text}
                </div>
              )}

              {message && message.type === 'error' && (
                <div className="bg-[#EB0000] text-white px-4 py-3.5 rounded-md font-normal text-[14px] leading-relaxed shadow-xs">
                  {message.text}
                </div>
              )}

              {/* Available Balance Section */}
              <div>
                <label className="block text-[#7A848E] text-[13px] font-normal mb-2">Available Balance</label>
                <div className="flex rounded-md overflow-hidden border border-gray-300 h-[46px]">
                  <div className="bg-white text-[#3F4A54] text-[13px] px-3.5 border-r border-gray-200 font-normal flex items-center justify-center shrink-0">
                    IDR
                  </div>
                  <div className={`flex-1 ${isLowBalance ? 'bg-[#EB0000] text-white/95' : 'bg-[#05C389] text-white'} text-[14px] px-3.5 font-normal font-sans tabular-nums flex items-center`}>
                    {isLowBalance ? 'No Balance' : `Rp ${balance.toLocaleString('id-ID')}`}
                  </div>
                </div>
              </div>

              {/* Withdrawal Currency */}
              <div>
                <label className="block text-[#7A848E] text-[13px] font-normal mb-2">Withdrawal Currency</label>
                <div className="bg-white border border-gray-300 rounded-md px-3.5 h-[46px] text-[#2D3748] text-[14px] flex items-center justify-between">
                  <span>IDR (Indonesia Rupiah)</span>
                  <span className="text-[#A0AEC0] text-[10px] leading-none select-none">▼</span>
                </div>
              </div>

              {/* Withdrawal To */}
              <div>
                <label className="block text-[#7A848E] text-[13px] font-normal mb-2">Withdrawal To</label>
                <div className="relative">
                  <select 
                    className="w-full bg-white border border-gray-300 rounded-md px-3.5 pr-8 h-[46px] text-[#2D3748] text-[14px] outline-none focus:border-[#08B9ED] appearance-none cursor-pointer truncate"
                    value={selectedAccountChoice}
                    onChange={(e) => handleAccountChoiceChange(e.target.value)}
                    disabled={isAccountDeactivated}
                  >
                    {(!savedBankAccounts || savedBankAccounts.length === 0) && (
                      <option value="">-- Pilih Rekening / Bank Penarikan --</option>
                    )}
                    
                    {savedBankAccounts && savedBankAccounts.map(acc => {
                      const isEwallet = E_WALLET_OPTIONS.some(ew => acc.bankName.toLowerCase().includes(ew.toLowerCase()));
                      const labelPrefix = isEwallet ? 'E-Wallet' : 'Bank';
                      return (
                        <option key={acc.id} value={`saved:${acc.id}`}>
                          {`${labelPrefix} : ${acc.accountHolderName.toUpperCase()} ${acc.bankName.toUpperCase()} ${formatAccountNumberSpaces(acc.accountNumber)}`}
                        </option>
                      );
                    })}

                    <optgroup label="Bank Lain (Input Manual)">
                      {BANK_OPTIONS.map(b => (
                        <option key={b} value={`bank:${b}`}>Bank : {b}</option>
                      ))}
                    </optgroup>

                    <optgroup label="E-Wallet (Input Manual)">
                      {E_WALLET_OPTIONS.map(e => (
                        <option key={e} value={`ewallet:${e}`}>E-Wallet : {e}</option>
                      ))}
                    </optgroup>
                  </select>
                  <span className="text-[#A0AEC0] text-[10px] leading-none absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none select-none">▼</span>
                </div>
                
                {/* Manual inputs only shown when user hasn't picked a saved account */}
                {!isSavedAccountSelected && (
                  <div className="mt-2.5 space-y-2.5">
                    <input 
                      type="text"
                      placeholder="Nomor Rekening / No. HP E-Wallet"
                      className="w-full bg-white border border-gray-300 rounded-md px-3.5 h-[42px] text-[#2D3748] text-[14px] outline-none focus:border-[#08B9ED] font-sans tabular-nums placeholder:text-[#A0AEC0]"
                      value={accountNumber}
                      onChange={e => setAccountNumber(e.target.value)}
                      disabled={isAccountDeactivated}
                    />
                    <input 
                      type="text"
                      placeholder="Nama Pemilik Rekening"
                      className="w-full bg-white border border-gray-300 rounded-md px-3.5 h-[42px] text-[#2D3748] text-[14px] outline-none focus:border-[#08B9ED] uppercase placeholder:text-[#A0AEC0]"
                      value={accountHolderName}
                      onChange={e => setAccountHolderName(e.target.value)}
                      disabled={isAccountDeactivated}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#5C6773] hover:text-[#08B9ED]">
                        <input
                          type="checkbox"
                          checked={saveToSettings}
                          onChange={(e) => setSaveToSettings(e.target.checked)}
                          disabled={isAccountDeactivated}
                          className="w-3.5 h-3.5 text-[#08B9ED] rounded border-gray-300 focus:ring-[#08B9ED] cursor-pointer"
                        />
                        <span>Simpan rekening ini ke Pengaturan</span>
                      </label>
                      {accountNumber && accountHolderName && bankOrEwalletName && !isAccountDeactivated && (
                        <button
                          type="button"
                          onClick={handleQuickSaveToSettings}
                          className="text-[11px] bg-slate-100 hover:bg-[#08B9ED] hover:text-white text-[#45545C] px-2.5 py-1 rounded transition-colors font-semibold cursor-pointer"
                        >
                          Simpan
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Amount Withdrawal */}
              <div>
                <label className="block text-[#7A848E] text-[13px] font-normal mb-2">Amount Withdrawal</label>
                <div className="flex rounded-md overflow-hidden border border-gray-300 h-[46px] bg-white focus-within:border-[#08B9ED]">
                  <div className="bg-white text-[#3F4A54] text-[13px] px-3.5 border-r border-gray-200 font-normal flex items-center justify-center shrink-0">
                    IDR
                  </div>
                  <input 
                    type="text" 
                    placeholder="Amount Withdrawal"
                    className="flex-1 bg-white px-3.5 text-[#2D3748] text-[14px] outline-none font-sans tabular-nums placeholder:text-[#8C96A0]"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    disabled={isAccountDeactivated}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-1">
                {isAccountDeactivated ? (
                  <button 
                    type="button" 
                    disabled={true}
                    className="w-full bg-gray-400 text-white font-semibold py-2.5 px-6 rounded-md text-sm cursor-not-allowed opacity-85"
                  >
                    Akun Belum Aktif Silahkan Hubungi Admin
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <button 
                      type="submit" 
                      disabled={isLoadingTransactions} 
                      className="bg-[#08B9ED] hover:bg-[#07A6D5] text-white font-medium py-2.5 px-6 rounded-md text-sm transition-all shadow-xs active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                    >
                      {isLoadingTransactions ? 'Processing...' : 'Submit Withdrawal'}
                    </button>
                    <Link 
                      to="/setting?tab=bank"
                      className="text-xs text-[#08B9ED] hover:underline font-medium"
                    >
                      Kelola Rekening
                    </Link>
                  </div>
                )}
              </div>

              {/* Subtle Notice */}
              <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-md text-amber-900 text-xs">
                <div className="flex items-start">
                  <InformationCircleIcon className="w-4 h-4 mr-1.5 mt-0.5 text-amber-600 shrink-0" />
                  <p className="text-amber-800">Min Rp 10,000, Max Rp 500,000,000, Fee 0%.</p>
                </div>
              </div>

            </form>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: WITHDRAWAL HISTORY (7 cols, EXACT MATCH TO SCREENSHOTS) ================= */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            
            {/* Dark Slate Top Header Bar from Screenshot: "Withdrawal History" */}
            <div className="bg-[#38485B] px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-white text-lg font-medium tracking-wide">
                Withdrawal History
              </h3>
            </div>
            
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                {/* PDF and Print Buttons */}
                <div className="flex space-x-2 mb-3">
                  <button 
                    onClick={handlePrint}
                    className="bg-[#0096EB] hover:bg-[#0084D1] text-white text-xs px-4 py-1.5 rounded font-medium transition-colors shadow-xs cursor-pointer"
                  >
                    PDF
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="bg-[#0096EB] hover:bg-[#0084D1] text-white text-xs px-4 py-1.5 rounded font-medium transition-colors shadow-xs cursor-pointer"
                  >
                    Print
                  </button>
                </div>

                {/* Filter / Search Box from Screenshot */}
                <div className="mb-4">
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder=""
                    className="w-48 bg-white border border-gray-300 rounded px-2.5 py-1 text-xs text-gray-700 outline-none focus:border-[#0096EB]"
                  />
                </div>
                
                {/* History Table matching screenshot */}
                <div className="overflow-x-auto border border-gray-200 rounded-none">
                  <table className="w-full text-center border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-white border-b border-gray-200 text-[#5A6A7E] text-xs font-semibold">
                        <th className="p-3 border-r border-gray-200 w-24">
                          <div className="inline-flex items-center gap-1">
                            <span>Fee</span>
                            <span className="text-[10px] text-gray-400">⬍</span>
                          </div>
                        </th>
                        <th className="p-3 border-r border-gray-200 w-36">
                          <div className="inline-flex items-center gap-1">
                            <span>Received</span>
                            <span className="text-[10px] text-gray-400">⬍</span>
                          </div>
                        </th>
                        <th className="p-3 border-r border-gray-200">
                          <div className="inline-flex items-center gap-1">
                            <span>Berita</span>
                            <span className="text-[10px] text-gray-400">⬍</span>
                          </div>
                        </th>
                        <th className="p-3 w-32">
                          <div className="inline-flex items-center gap-1">
                            <span>Status</span>
                            <span className="text-[10px] text-gray-400">⬍</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredHistory.map(wd => {
                        const isDone = wd.status === TransactionStatus.SUCCESS;
                        const isPending = wd.status === TransactionStatus.PENDING;
                        const isRejected = wd.status === TransactionStatus.REJECTED || wd.status === TransactionStatus.CANCELLED || wd.status === TransactionStatus.FAILED;

                        // ATUR WARNA TEKS SESUAI INSTRUKSI USER:
                        // "teksnya juga merah kalau masih pending dan teksya jadi hitam jika done"
                        const textColorClass = isPending 
                          ? 'text-[#C0392B]' 
                          : isDone 
                          ? 'text-[#2B3442]' 
                          : 'text-[#C0392B]';

                        return (
                          <tr key={wd.id} className="text-xs transition-colors hover:bg-slate-50/50">
                            
                            {/* Fee Cell */}
                            <td className={`p-4 border-r border-gray-200 font-sans tabular-nums align-top ${textColorClass}`}>
                              Rp 0
                            </td>

                            {/* Received Cell (Dua baris persis seperti di screenshot) */}
                            <td className={`p-4 border-r border-gray-200 font-sans align-top ${textColorClass}`}>
                              <div>Rp</div>
                              <div className="font-medium mt-0.5">
                                {wd.amount.toLocaleString('en-US')}
                              </div>
                            </td>

                            {/* Berita Cell (Persis seperti di screenshot) */}
                            <td className={`p-4 border-r border-gray-200 text-center leading-relaxed align-top ${textColorClass}`}>
                              <div>Withdrawal</div>
                              <div>IDR</div>
                              <div>Balance</div>
                              <div>To: Bank</div>
                              <div>Account</div>
                              <div className="uppercase">
                                (IDR) {wd.accountHolderName}
                              </div>
                              <div className="uppercase font-medium">
                                {wd.bankOrEwalletName || wd.method}
                              </div>
                              <div className="font-sans font-medium tracking-wider">
                                {formatAccountNumberDisplay(wd.accountNumber)}
                              </div>
                            </td>

                            {/* Status Cell (Badge Done hijau / Pending salmon peach persis seperti di screenshot) */}
                            <td className="p-4 align-top text-center">
                              {isDone && (
                                <span className="inline-block px-4 py-1.5 rounded-lg text-white font-medium text-xs bg-[#00BA88] shadow-xs">
                                  Done
                                </span>
                              )}

                              {isPending && (
                                <span className="inline-block px-4 py-1.5 rounded-lg text-white font-medium text-xs bg-[#EB7654] shadow-xs">
                                  Pending
                                </span>
                              )}

                              {isRejected && (
                                <span className="inline-block px-4 py-1.5 rounded-lg text-white font-medium text-xs bg-[#DC2626] shadow-xs">
                                  Rejected
                                </span>
                              )}

                              {!isDone && !isPending && !isRejected && (
                                <span className="inline-block px-3 py-1 rounded text-gray-700 bg-gray-200 font-medium text-xs">
                                  {wd.status}
                                </span>
                              )}
                            </td>

                          </tr>
                        );
                      })}

                      {filteredHistory.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-gray-400 text-xs">
                            Belum ada riwayat penarikan dana.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bottom Pagination Matching Screenshot: Previous [ 1 ] Next */}
              <div className="flex items-center justify-center gap-3 mt-8 text-xs text-[#89939D]">
                <button 
                  type="button"
                  className="hover:text-gray-700 transition-colors cursor-pointer"
                >
                  Previous
                </button>
                <span className="w-6 h-6 bg-[#EBA315] text-white font-bold rounded flex items-center justify-center text-xs shadow-xs">
                  1
                </span>
                <button 
                  type="button"
                  className="hover:text-gray-700 transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>

            </div>
          </div>
        </div>

      </div>
    </WalletLayout>
  );
};

export default WalletWithdrawal;