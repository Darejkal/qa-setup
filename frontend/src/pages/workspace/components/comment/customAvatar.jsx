import React, { useState, useEffect } from 'react';

// Hàm tạo màu ngẫu nhiên (trừ màu trắng)
function getRandomColor() {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  // Kiểm tra nếu màu sinh ra là trắng, sinh lại
  if (color === '#ffffff') {
    return getRandomColor();
  }
  return color;
}

const CustomAvatar = ({ fullName, id }) => {
  const [colorMap, setColorMap] = useState({});

  useEffect(() => {
    if (!colorMap[id]) {
      const randomColor = getRandomColor();
      setColorMap((prevMap) => ({
        ...prevMap,
        [id]: randomColor,
      }));
    }
  }, [id, colorMap]);

  const backgroundColor = colorMap[id];

  const initial = fullName.charAt(0).toUpperCase();

  return (
    <div
      className="avatar avatar-md online me-3 avatar-rounded mt-sm-0 mt-4"
      style={{
        backgroundImage: `none`,
        backgroundColor,
        color: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {initial}
    </div>
  );
};

export default CustomAvatar;