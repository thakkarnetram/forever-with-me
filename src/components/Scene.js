import React from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

// Drawn stand-ins for old photographs, used on the welcome page.
const SCENES = {
  family: (
    <>
      <Rect width="150" height="150" fill="#C3BAAA" />
      <Circle cx="56" cy="52" r="14" fill="#5B544B" />
      <Circle cx="96" cy="56" r="13" fill="#615A50" />
      <Path d="M28 150c2-34 12-62 28-62s26 28 28 62z" fill="#6E665B" />
      <Path d="M70 150c2-32 12-58 26-58s24 26 26 58z" fill="#7A7164" />
    </>
  ),
  window: (
    <>
      <Defs>
        <LinearGradient id="light" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#EBC796" />
          <Stop offset="0.6" stopColor="#D19A72" />
          <Stop offset="1" stopColor="#8E6A62" />
        </LinearGradient>
      </Defs>
      <Rect width="150" height="150" fill="#43372F" />
      <Rect x="38" y="24" width="74" height="72" rx="2" fill="url(#light)" />
      <Path d="M75 24v72M38 60h74" stroke="#3E322C" strokeWidth="3" />
      <Path d="M26 100h98v7H26z" fill="#6A5446" />
      <Path
        d="M52 100c0-15 4-21 8-25 1 6 0 12-2 16 3-6 8-9 12-9-4 4-6 10-6 18z"
        fill="#4E5C42"
      />
    </>
  ),
  sea: (
    <>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#B9C6D2" />
          <Stop offset="0.5" stopColor="#E6D3B4" />
          <Stop offset="0.52" stopColor="#6E8798" />
          <Stop offset="1" stopColor="#3E5466" />
        </LinearGradient>
      </Defs>
      <Rect width="150" height="150" fill="url(#sky)" />
      <Circle cx="75" cy="64" r="13" fill="#F6E2BE" />
      <Path
        d="M20 92h30M80 104h45M35 118h40"
        stroke="#9AB0C0"
        strokeWidth="1.4"
        opacity="0.6"
        strokeLinecap="round"
      />
    </>
  ),
};

const Scene = ({name}) => (
  <Svg
    width="100%"
    height="100%"
    viewBox="0 0 150 150"
    preserveAspectRatio="xMidYMid slice">
    {SCENES[name]}
  </Svg>
);

export default Scene;
