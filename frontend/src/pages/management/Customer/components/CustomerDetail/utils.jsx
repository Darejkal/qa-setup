import * as React from 'react';

export const CharacterIcon = (props) => {
  const [isMouseOver, setIsMouseOver] = React.useState(false);
  return (
    <svg
      xmlns="SVG namespace"
      xmlSpace="SVG namespace"
      version="1.0"
      width={props.txt ? props.txt.toString().length * 10 + 4 : 14}
      height="20"
      {...props}
      onMouseEnter={() => setIsMouseOver(true)}
      onMouseLeave={() => setIsMouseOver(false)}
      style={{ backgroundColor: isMouseOver ? 'rgba(25, 118, 210, 0.12)' : 'white', cursor: 'pointer', borderRadius: '15%', margin: '0 4px' }}
    >
      <text
        x="50%"
        y="64%"
        fill="blue"
        fontSize={16}
        textAnchor='middle'
        dominantBaseline='middle'
      >
        {props.txt}
      </text>
    </svg>
  );
};

export const getValue = (obj, key) => obj[key];
