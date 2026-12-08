import type { MouseEvent } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { usePageTransition } from './PageTransitionProvider';

export interface TransitionLinkProps extends LinkProps {
  transitionLabel?: string;
}

export function TransitionLink({
  to,
  transitionLabel,
  onClick,
  target,
  ...rest
}: TransitionLinkProps) {
  const { navigateWithTransition, hasProvider } = usePageTransition();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !hasProvider) return;

    // Respect new-tab clicks, modifier keys, and external targets natively.
    if (
      target === '_blank' ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (typeof to === 'string') {
      event.preventDefault();
      navigateWithTransition(to, transitionLabel);
    }
  };

  return <Link to={to} target={target} onClick={handleClick} {...rest} />;
}
