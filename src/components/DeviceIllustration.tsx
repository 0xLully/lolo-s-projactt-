import React from 'react';
import { DeviceCategory, DeviceStatus } from '../types/ids';

interface DeviceIllustrationProps {
  category: DeviceCategory;
  status: DeviceStatus;
  size?: number;
  isDark?: boolean;
}

export const DeviceIllustration: React.FC<DeviceIllustrationProps> = ({
  category,
  status,
  size = 38,
  isDark = false,
}) => {
  const strokeColor =
    status === 'alert'
      ? isDark
        ? '#FDBA74'
        : '#9A3412'
      : status === 'isolated'
      ? isDark
        ? '#9CA3AF'
        : '#6B7280'
      : isDark
      ? '#E5E7EB'
      : '#111827';

  const accentColor =
    status === 'alert'
      ? isDark
        ? '#FB923C'
        : '#C2410C'
      : status === 'isolated'
      ? isDark
        ? '#FB7185'
        : '#BE123C'
      : isDark
      ? '#34D399'
      : '#15803D';

  const fillTint =
    status === 'alert'
      ? isDark
        ? '#2B1912'
        : '#FFF7ED'
      : status === 'isolated'
      ? isDark
        ? '#231D20'
        : '#F5F5F4'
      : isDark
      ? '#1D2220'
      : '#F4F7F5';

  const innerFill = isDark ? '#1A1C20' : '#FFFFFF';
  const boxStroke =
    status === 'alert'
      ? isDark
        ? '#9A3412'
        : '#FDBA74'
      : isDark
      ? '#2A2D34'
      : '#E5E7EB';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="8"
        fill={fillTint}
        stroke={boxStroke}
        strokeWidth="1.2"
      />

      {category === 'Pipeline Pump' && (
        <g>
          <path
            d="M6 24H12M28 24H34"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx="20"
            cy="22"
            r="8"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <circle cx="20" cy="22" r="3.2" stroke={accentColor} strokeWidth="1.5" />
          <path
            d="M20 10V14M16 10H24"
            stroke={accentColor}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M14 31H26"
            stroke={strokeColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === 'Road Sensor' && (
        <g>
          <path
            d="M8 31L14 13H26L32 31"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 15V19M20 23V27"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M14.5 11.5C17.5 8.5 22.5 8.5 25.5 11.5"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="13.5" r="2.2" fill={accentColor} />
        </g>
      )}

      {category === 'Metro Sensor' && (
        <g>
          <rect
            x="10"
            y="9"
            width="20"
            height="19"
            rx="4"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <rect
            x="13"
            y="12.5"
            width="14"
            height="7"
            rx="1.5"
            fill={fillTint}
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <circle cx="15" cy="23.5" r="1.3" fill={accentColor} />
          <circle cx="25" cy="23.5" r="1.3" fill={accentColor} />
          <path
            d="M12 32L15 28M28 32L25 28M10 32H30"
            stroke={strokeColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === 'Pressure Sensor' && (
        <g>
          <circle
            cx="20"
            cy="18"
            r="9.5"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path
            d="M14.5 21.5A6.5 6.5 0 1 1 25.5 21.5"
            stroke={accentColor}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="18"
            x2="24"
            y2="13.5"
            stroke={accentColor}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="20" cy="18" r="1.5" fill={strokeColor} />
          <path
            d="M20 27.5V33M15 33H25"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === 'Grid Transformer' && (
        <g>
          <rect
            x="9"
            y="14"
            width="22"
            height="18"
            rx="2.2"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path
            d="M14 9V14M20 8V14M26 9V14"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="14" cy="9" r="1.3" fill={accentColor} />
          <circle cx="20" cy="8" r="1.3" fill={accentColor} />
          <circle cx="26" cy="9" r="1.3" fill={accentColor} />
          <path
            d="M21 17.5L17.5 23H20.5L19.5 28.5L23.5 22.5H20.5L21 17.5Z"
            fill={accentColor}
          />
        </g>
      )}

      {category === 'Smart HVAC' && (
        <g>
          <rect
            x="7"
            y="9"
            width="26"
            height="20"
            rx="2.5"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <circle cx="16" cy="19" r="5.5" stroke={accentColor} strokeWidth="1.4" />
          <path
            d="M16 14.5V23.5M11.5 19H20.5"
            stroke={strokeColor}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <line x1="25" y1="14" x2="29" y2="14" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="18" x2="29" y2="18" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="22" x2="29" y2="22" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M11 32.5C13.5 31 16 34 18.5 32.5C21 31 23.5 34 26 32.5"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === 'Storage Unit' && (
        <g>
          <rect
            x="9"
            y="7"
            width="22"
            height="26"
            rx="2.5"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <line x1="12" y1="14" x2="28" y2="14" stroke={strokeColor} strokeWidth="1.4" />
          <line x1="12" y1="21" x2="28" y2="21" stroke={strokeColor} strokeWidth="1.4" />
          <line x1="12" y1="28" x2="28" y2="28" stroke={strokeColor} strokeWidth="1.4" />
          <circle cx="14.5" cy="10.5" r="1.3" fill={accentColor} />
          <circle cx="14.5" cy="17.5" r="1.3" fill={accentColor} />
          <circle cx="14.5" cy="24.5" r="1.3" fill={strokeColor} />
          <path d="M24 10.5H27M24 17.5H27M24 24.5H27" stroke={strokeColor} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {category === 'Electronic Door' && (
        <g>
          <rect
            x="10"
            y="7"
            width="16"
            height="26"
            rx="1.5"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <rect
            x="28"
            y="14"
            width="5"
            height="9"
            rx="1"
            fill={innerFill}
            stroke={accentColor}
            strokeWidth="1.4"
          />
          <circle cx="30.5" cy="17" r="1" fill={accentColor} />
          <rect x="21" y="18.5" width="7" height="2.4" rx="1" fill={accentColor} />
          <circle cx="14.5" cy="20" r="1.4" fill={strokeColor} />
          <line x1="7" y1="33" x2="33" y2="33" stroke={strokeColor} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {category === 'IP Camera' && (
        <g>
          <path d="M8 29V22H14" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M11 14L27 10L30 19L14 23L11 14Z"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="29.5" cy="14.5" r="3" fill={innerFill} stroke={accentColor} strokeWidth="1.5" />
          <circle cx="29.5" cy="14.5" r="1.1" fill={accentColor} />
        </g>
      )}

      {category === 'Energy Meter' && (
        <g>
          <rect
            x="9"
            y="8"
            width="22"
            height="24"
            rx="3"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <rect
            x="13"
            y="12"
            width="14"
            height="7"
            rx="1"
            fill={fillTint}
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <path
            d="M21 21L17.5 25.5H20.5L19.5 29.5L23.5 24.5H20.5L21 21Z"
            fill={accentColor}
          />
        </g>
      )}

      {category === 'Edge Gateway' && (
        <g>
          <rect
            x="8"
            y="10"
            width="24"
            height="20"
            rx="2.5"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <rect
            x="15"
            y="15"
            width="10"
            height="10"
            rx="1.2"
            fill={fillTint}
            stroke={accentColor}
            strokeWidth="1.4"
          />
          <path
            d="M17.5 11V14M22.5 11V14M17.5 26V29M22.5 26V29M11 17.5H14M11 22.5H14M26 17.5H29M26 22.5H29"
            stroke={strokeColor}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      )}

      {category === 'Connected Vehicle' && (
        <g>
          <path
            d="M6 23L9.5 14.5H24.5L28 20.5H33.5C34.3 20.5 35 21.2 35 22V27H5V24C5 23.4 5.4 23 6 23Z"
            fill={innerFill}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="27.5" r="3" fill={fillTint} stroke={accentColor} strokeWidth="1.5" />
          <circle cx="28" cy="27.5" r="3" fill={fillTint} stroke={accentColor} strokeWidth="1.5" />
          <path d="M12 17H22.5" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
