import { useState, useEffect } from "react";

const TabToTop = () => {
  const [backToTop, setBackToTop] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setBackToTop("d-block");
      } else {
        setBackToTop("");
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollUp = () => {
    window.scrollTo({
      top: 10,
      behavior: "smooth",
    });
  };

  return (
    <div
      style={{ borderRadius: '50%' }}
      id="back-to-top"
      onClick={scrollUp}
      className={`scrollToTop ${backToTop}`}
    >
      <span className="arrow">
        <i className="ri-arrow-up-s-fill fs-20 pt-1"></i>
      </span>
    </div>
  );
};

export default TabToTop;
