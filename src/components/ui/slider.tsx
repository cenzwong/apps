import * as React from 'react';
import { cn } from '../../lib/utils';

export type SliderProps = Omit<React.ComponentProps<'input'>, 'type'>;

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(function Slider({ className, ...props }, ref) {
  return <input ref={ref} type="range" className={cn('ui-slider', className)} {...props} />;
});
