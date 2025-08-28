import { useCallback, useEffect, useMemo, useState } from 'react';
import CustomerServices from 'services/customerServices';

const useCustomer = (isDetailView) => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const fetchAllCustomers = async function fetchListServer() {
    setIsLoading(true);
    const params = {
      page: 1,
      size: 10000,
    };
    try {
      const response = await CustomerServices.fetchAll(params);
      if (response && response.status === 200 && response.data.code === 2000) {
        const result = response.data.data;
        setCustomers(result);
        setIsLoading(false);
      }
    } catch (error) {
      //
    }
  };

  useEffect(() => {
    if (isDetailView) return;
    fetchAllCustomers();
  }, [isDetailView]);

  const customerOptions = useMemo(() => {
    return customers.map(customer => ({
      id: customer.id,
      label: customer.name,
    }));
  }, [customers]);

  const getSelectedCustomer = useCallback((id) => {
    return customerOptions.find(f => f.id === id);
  }, [customerOptions]);

  return {
    customerOptions,
    isLoading,
    getSelectedCustomer,
  };
};

export default useCustomer;
