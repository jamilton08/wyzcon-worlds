import { useEffect, useRef } from 'react';
import { mountHat } from './hat.js';

/** The Wyzcon hat, turning. All of the drawing is in hat.js. */
export default function SpinningHat({ className = '' }) {
  const canvas = useRef(null);
  useEffect(() => mountHat(canvas.current), []);
  return <canvas ref={canvas} className={`spinning-hat ${className}`} role="img" aria-label="The Wyzcon wizard hat, slowly turning" />;
}
