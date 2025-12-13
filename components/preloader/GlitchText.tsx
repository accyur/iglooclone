import React, { useEffect, useState, useMemo } from 'react';
import { motion, useAnimate } from 'framer-motion';

interface GlitchTextProps {
  text: string;
  trigger: boolean;
  onComplete?: () => void;
}

export const GlitchText: React.FC<GlitchTextProps> = ({ text, trigger, onComplete }) => {
  const [scope, animate] = useAnimate();
  const [displayText, setDisplayText] = useState('');
  
  // Random characters for scrambling
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';

  useEffect(() => {
    if (trigger) {
      // Scramble effect
      let iteration = 0;
      const interval = setInterval(() => {
        setDisplayText(
          text
            .split('')
            .map((letter, index) => {
              if (index < iteration) {
                return text[index];
              }
              return chars[Math.floor(Math.random() * chars.length)];
            })
            .join('')
        );

        if (iteration >= text.length) {
          clearInterval(interval);
          if (onComplete) onComplete();
        }

        iteration += 1 / 3;
      }, 30);

      // Glitch animation using Framer Motion
      animate(scope.current, { x: [-2, 2, -1, 0], opacity: [1, 0.8, 1] }, { duration: 0.2, repeat: 5, repeatType: "mirror" });
      
      return () => clearInterval(interval);
    } else {
      setDisplayText('');
    }
  }, [trigger, text, onComplete, animate, scope]);

  // eslint-disable-next-line react-hooks/purity
  const randomDelay = useMemo(() => Math.random(), []);

  return (
    <div className="relative inline-block" ref={scope}>
      <motion.span
        className="text-4xl md:text-6xl font-bold text-white relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {displayText}
      </motion.span>
      {/* Glitch layers */}
      <motion.span
        className="absolute top-0 left-0 -z-10 text-4xl md:text-6xl font-bold text-red-500 opacity-70"
        animate={trigger ? { x: [-2, 2, -1, 0], opacity: [0, 0.7, 0] } : {}}
        transition={{ duration: 0.1, repeat: Infinity, repeatDelay: randomDelay }}
      >
        {displayText}
      </motion.span>
      <motion.span
        className="absolute top-0 left-0 -z-10 text-4xl md:text-6xl font-bold text-cyan-500 opacity-70"
        animate={trigger ? { x: [2, -2, 1, 0], opacity: [0, 0.7, 0] } : {}}
        transition={{ duration: 0.1, repeat: Infinity, repeatDelay: randomDelay }}
      >
        {displayText}
      </motion.span>
    </div>
  );
};
