/* eslint-disable react/jsx-no-useless-fragment */
import { m, useInView } from 'framer-motion';
import { ReactNode, useRef } from 'react';

interface ComponentLoadMotionProps {
  id: string;
  index: number;
  children: ReactNode;
  disabled: boolean;
}

interface InViewMotionProps {
  children: ReactNode;
  disabled: boolean;
}

interface Props {
  id: string;
  index: number;
  children: ReactNode;
  disabledScrollMotion?: boolean;
  disabledBuildMotion?: boolean;
}

const ComponentMotion = ({ id, index, children, disabled }: ComponentLoadMotionProps) => {
  const DELAY = 0.2;

  if (disabled) return <>{children}</>;

  return (
    <m.div
      key={id}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: DELAY * (index + 1), duration: 0.2 + 0.2 * index }}
    >
      {children}
    </m.div>
  );
};

const InViewMotion = ({ children, disabled }: InViewMotionProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref);

  if (disabled) return <>{children}</>;

  return (
    <m.div
      ref={ref}
      initial={{ opacity: 1 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </m.div>
  );
};

const PageMotion = ({
  id,
  index,
  children,
  disabledBuildMotion = false,
  disabledScrollMotion = false,
}: Props): JSX.Element | null => {
  if (!children) return null;

  if (Array.isArray(children)) {
    if (children.length > 1) {
      return (
        <>
          {children.map((child, i) => {
            const childId = `${id}-${child?.props?.id || index + i}`;
            return (
              <ComponentMotion
                key={childId}
                id={childId}
                index={index + i}
                disabled={disabledBuildMotion}
              >
                <InViewMotion disabled={disabledScrollMotion}>{child}</InViewMotion>
              </ComponentMotion>
            );
          })}
        </>
      );
    }

    if (children.length === 1) {
      return (
        <ComponentMotion id={id} index={index} disabled={disabledBuildMotion}>
          <InViewMotion disabled={disabledScrollMotion}>{children[0]}</InViewMotion>
        </ComponentMotion>
      );
    }
  }

  return (
    <ComponentMotion id={id} index={index} disabled={disabledBuildMotion}>
      <InViewMotion disabled={disabledScrollMotion}>{children}</InViewMotion>
    </ComponentMotion>
  );
};

export default PageMotion;
