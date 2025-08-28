import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import WidgetServices from "services/widgetServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { getAppConfig } from "services/localStorage";
import { getRandomId } from "../helpers/formHelpers";

const useWidgetList = () => {
  const dispatch = useDispatch();
  const [widgets, setWidgets] = useState([]);
  const [layouts, setLayouts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const fetchAllWidgets = async function fetchListServer() {
    setIsLoading(true);
    const params = {
      page: 1,
      size: 10000,
    };
    try {
      const response = await WidgetServices.fetchAll(params);
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const result = data?.map((widget) => {
          let parsedValue = [];
          try {
            parsedValue = JSON.parse(widget.value_column);
          } catch {
            //
          }
          return {
            ...widget,
            value_column: parsedValue,
          };
        });
        setWidgets(result);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLayouts = async function fetchWidgetLayouts() {
    setIsLoading(true);
    setLayouts([]);
    const params = {
      page: 1,
      size: 10000,
    };
    try {
      const response = await WidgetServices.fetchLayouts(params);
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const result = JSON.parse(data) ?? [];
        setLayouts(result.map((layout) => ({ ...layout, key: getRandomId() })));
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };

  const addOrUpdateWidget = (widget) => {
    const formatedWidget = {
      ...widget,
      value_column: JSON.parse(widget.value_column),
    };
    const existingWidget = widgets.find((f) => f.id === formatedWidget.id);
    if (!existingWidget) {
      const newWidgets = [...widgets];
      newWidgets.unshift(formatedWidget);
      setWidgets(newWidgets);
    } else {
      setWidgets(
        widgets.map((f) => {
          if (f.id === formatedWidget.id) return formatedWidget;
          return f;
        })
      );
    }
  };

  useEffect(() => {
    const appConfig = getAppConfig();
    if (!appConfig) return;
    fetchAllWidgets();
    fetchLayouts();
  }, []);

  return {
    refreshWidgets: fetchAllWidgets,
    widgets,
    layouts,
    isLoading,
    refreshLayout: fetchLayouts,
    addOrUpdateWidget,
  };
};

export default useWidgetList;
