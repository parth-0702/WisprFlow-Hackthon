import { useInView, useReducedMotion } from 'motion/react';
import {
  forwardRef,
  lazy,
  memo,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';

const MetalShader = lazy(() =>
  import('@paper-design/shaders-react').then(({ LiquidMetal }) => ({ default: LiquidMetal })),
);

let webGLAvailable: boolean | undefined;
function canRenderMetal() {
  if (webGLAvailable !== undefined) return webGLAvailable;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    webGLAvailable = !!context;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webGLAvailable = false;
  }
  return webGLAvailable;
}

export interface LiquidMetalProps {
  colorBack?: string;
  colorTint?: string;
  speed?: number;
  repetition?: number;
  distortion?: number;
  scale?: number;
  className?: string;
  style?: CSSProperties;
  paused?: boolean;
}

export const LiquidMetal = memo(function LiquidMetal({
  colorBack = '#888888',
  colorTint = '#ffffff',
  speed = 0.4,
  repetition = 4,
  distortion = 0.15,
  scale = 1,
  className = '',
  style,
  paused = false,
}: LiquidMetalProps) {
  const surface = useRef<HTMLSpanElement>(null);
  const inView = useInView(surface, { margin: '50px' });
  const reducedMotion = useReducedMotion();
  const [supported, setSupported] = useState(false);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );

  useEffect(() => {
    if (!reducedMotion) setSupported(canRenderMetal());
  }, [reducedMotion]);
  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  return (
    <span
      ref={surface}
      className={`liquid-metal-surface ${className}`}
      style={style}
      aria-hidden="true"
    >
      {supported && inView && !reducedMotion && (
        <Suspense fallback={null}>
          <MetalShader
            colorBack={colorBack}
            colorTint={colorTint}
            speed={paused || !pageVisible ? 0 : speed}
            repetition={repetition}
            distortion={distortion}
            softness={0}
            shiftRed={0.3}
            shiftBlue={-0.3}
            angle={45}
            shape="none"
            scale={scale}
            fit="cover"
            minPixelRatio={1}
            maxPixelCount={160000}
            webGlContextAttributes={{ powerPreference: 'low-power' }}
            style={{ width: '100%', height: '100%' }}
          />
        </Suspense>
      )}
    </span>
  );
});

export interface LiquidMetalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  icon?: ReactNode;
  borderWidth?: number;
  metalConfig?: Omit<LiquidMetalProps, 'className' | 'style' | 'paused'>;
  size?: 'sm' | 'md' | 'lg';
}

export const LiquidMetalButton = forwardRef<HTMLButtonElement, LiquidMetalButtonProps>(
  function LiquidMetalButton(
    {
      children,
      icon,
      borderWidth = 3,
      metalConfig,
      size = 'md',
      className = 'button primary',
      disabled,
      style,
      type = 'button',
      ...props
    },
    ref,
  ) {
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={disabled}
        className={`liquid-metal-button ${className}`}
        data-metal-size={size}
        style={{ '--metal-border': `${borderWidth}px`, ...style } as CSSProperties}
      >
        <LiquidMetal {...metalConfig} paused={disabled} />
        <span className="liquid-metal-body" aria-hidden="true" />
        <span className="liquid-metal-content">
          {icon && <span className="liquid-metal-icon">{icon}</span>}
          {children}
        </span>
      </button>
    );
  },
);

export default LiquidMetalButton;
