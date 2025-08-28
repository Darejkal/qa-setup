import { useEffect, useState } from 'react';
import LogConfigServices from 'services/logConfigServices';

const useLogConfigList = () => {
  const [configs, setConfigs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const fetchAllConfigs = async function fetchListServer() {
    setIsLoading(true);
    const params = {
      page: 1,
      size: 10000,
    };
    try {
      const response = await LogConfigServices.fetchAll(params);
      if (response.status === 200 && response.data.code === 2000) {
        const result = response.data.data?.items?.map((item) => {
          const { config, ...rest } = item;
          return {
            ...rest,
            config: JSON.stringify(config),
          };
        });
        setConfigs(result);
        setIsLoading(false);
      }
    } catch (error) {
      //
    }
  };

  useEffect(() => {
    fetchAllConfigs();
  }, []);

  return {
    fetchAllConfigs,
    configs,
    isLoading,
  };
};

export default useLogConfigList;
