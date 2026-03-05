import { useEffect, useRef, useState } from 'react';

export default function BlurText({
  text,
  delay = 50,
  animateBy = 'words', // 'words' or 'characters'
  direction = 'top', // 'top', 'bottom', 'left', 'right'
  onAnimationComplete,
  className = ''
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    // Start animation immediately on mount for hero section
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const segments = animateBy === 'words' 
    ? text.split(' ') 
    : text.split('');

  const getAnimationStyle = (index) => {
    const baseDelay = index * delay;
    
    const directionStyles = {
      top: { transform: 'translateY(-20px)' },
      bottom: { transform: 'translateY(20px)' },
      left: { transform: 'translateX(-20px)' },
      right: { transform: 'translateX(20px)' }
    };

    return {
      opacity: isVisible ? 1 : 0,
      filter: isVisible ? 'blur(0px)' : 'blur(10px)',
      transform: isVisible ? 'translate(0)' : directionStyles[direction].transform,
      transition: `all 0.5s cubic-bezier(0.4, 0, 0.2, 1) ${baseDelay}ms`,
    };
  };

  useEffect(() => {
    if (isVisible && onAnimationComplete) {
      const totalDuration = segments.length * delay + 500;
      const timer = setTimeout(onAnimationComplete, totalDuration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, segments.length, delay, onAnimationComplete]);

  return (
    <div ref={ref} className={className}>
      {segments.map((segment, index) => (
        <span
          key={index}
          style={getAnimationStyle(index)}
          className="inline-block"
        >
          {segment}
          {animateBy === 'words' && index < segments.length - 1 && '\u00A0'}
        </span>
      ))}
    </div>
  );
}
