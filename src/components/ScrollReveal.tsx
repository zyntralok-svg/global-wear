import { ReactNode, useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'rise' | 'fade' | 'curtain' | 'left' | 'right';
}

export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'rise',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [scrollDir, setScrollDir] = useState<'down' | 'up'>('down');

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 4) {
        setScrollDir(y >= lastY ? 'down' : 'up');
        lastY = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.95) {
            // Re-arm when scrolling back up past element for engaging bidirectional motion
            setVisible(false);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = (() => {
    if (variant === 'fade') return 'translate3d(0, 0, 0)';
    if (variant === 'left') return 'translate3d(-28px, 0, 0)';
    if (variant === 'right') return 'translate3d(28px, 0, 0)';
    if (variant === 'curtain') return 'translate3d(0, 18px, 0) scale(0.97)';
    return scrollDir === 'down'
      ? 'translate3d(0, 30px, 0)'
      : 'translate3d(0, -18px, 0)';
  })();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transitionProperty: 'opacity, transform',
        transitionDuration: visible ? '720ms' : '420ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
        willChange: 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}
