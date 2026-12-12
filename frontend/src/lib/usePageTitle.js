import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | NeelHub` : 'NeelHub — General Order Suppliers & Traders, Karachi';
  }, [title]);
}
