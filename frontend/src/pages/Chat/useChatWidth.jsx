import { useState, useEffect, useRef } from "react";

const useChatWidth = (setting, widthReport) => {
  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);
  const [widthChat, setWidthChat] = useState(window.innerWidth - 350);

  useEffect(() => {
    const handleResize = () => {
      const leftPanelWidth = leftPanelRef.current?.offsetWidth || 350;
      const rightPanelWidth = rightPanelRef.current?.offsetWidth || 0;

      if (!setting.isOpenRightPanel) {
        rightPanelRef.current.style.display = "none";
        setWidthChat(window.innerWidth - leftPanelWidth);
      } else if (setting.isOpenLeftPanel && setting.isOpenRightPanel) {
        setWidthChat(window.innerWidth - leftPanelWidth - rightPanelWidth);
      } else {
        rightPanelRef.current.style.display = "block";
        setWidthChat(window.innerWidth - widthReport);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, [setting, widthReport]);

  return { widthChat, leftPanelRef, rightPanelRef };
};

export default useChatWidth;
