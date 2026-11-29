import React, { useEffect, useRef } from 'react';

interface PaytrInstallmentTableProps {
  amount: number;
}

const PAYTR_INSTALLMENT_TOKEN = '52426ae3cf10ac67bb90dcdca05f8db7e6482f592b1437bf9c4099fe06cfc3d7';
const PAYTR_MERCHANT_ID = '780619';

export const PaytrInstallmentTable: React.FC<PaytrInstallmentTableProps> = ({ amount }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = document.getElementById('paytr_taksit_tablosu');
    if (!container) return;

    container.innerHTML = '';

    const existingScript = document.getElementById('paytr_taksit_script');
    if (existingScript) {
      existingScript.remove();
    }

    const formattedAmount = Number.isFinite(amount) && amount > 0 ? amount.toFixed(2) : '1000.00';

    const script = document.createElement('script');
    script.id = 'paytr_taksit_script';
    script.src = `https://www.paytr.com/odeme/taksit-tablosu/v2?token=${PAYTR_INSTALLMENT_TOKEN}&merchant_id=${PAYTR_MERCHANT_ID}&amount=${formattedAmount}&taksit=0&tumu=0`;
    script.async = true;

    const target = wrapperRef.current || document.body;
    target.appendChild(script);

    return () => {
      script.remove();
      const el = document.getElementById('paytr_taksit_tablosu');
      if (el) {
        el.innerHTML = '';
      }
    };
  }, [amount]);

  return (
    <div ref={wrapperRef} className="w-full overflow-x-auto">
      <div id="paytr_taksit_tablosu" />
    </div>
  );
};
