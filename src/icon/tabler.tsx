import type { ReactElement } from 'react';

import { IconProps, defaultFilledIconProps, defaultStrokeIconProps } from './props.js';

/** Attributes a path sets for itself, overriding the `<svg>`'s. */
type TablerPathAttributes = {
  fill?: string;
  opacity?: string;
  stroke?: string;
};

/** One `<path>` of a Tabler icon: its `d`, or its `d` and the attributes it sets itself. */
export type TablerPath = string | readonly [d: string, attributes: TablerPathAttributes];

/** An icon of the generated Tabler sets, `@korzun/design/icon/outline` and `/icon/filled`. */
export type TablerIcon = {
  (props: IconProps): ReactElement;
  displayName?: string;
};

const renderPaths = (paths: readonly TablerPath[]) =>
  paths.map((path, index) =>
    typeof path === 'string' ? (
      <path key={index} d={path} />
    ) : (
      <path key={index} d={path[0]} {...path[1]} />
    )
  );

/** Builds a Tabler outline icon, drawn like the hand-written stroke icons. */
export const tablerStrokeIcon = (displayName: string, paths: readonly TablerPath[]): TablerIcon => {
  const Icon: TablerIcon = (props) => {
    const {
      'aria-hidden': ariaHidden,
      'aria-label': ariaLabel,
      className,
      fill,
      height,
      role,
      stroke,
      strokeWidth,
      width,
    } = { ...defaultStrokeIconProps, ...props };

    return (
      <svg
        aria-hidden={ariaHidden}
        aria-label={ariaLabel}
        className={className}
        fill={fill}
        height={height}
        role={role}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        viewBox="0 0 24 24"
        width={width}
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderPaths(paths)}
      </svg>
    );
  };
  Icon.displayName = displayName;
  return Icon;
};

/** Builds a Tabler filled icon, drawn like the hand-written filled icons. */
export const tablerFilledIcon = (displayName: string, paths: readonly TablerPath[]): TablerIcon => {
  const Icon: TablerIcon = (props) => {
    const {
      'aria-hidden': ariaHidden,
      'aria-label': ariaLabel,
      className,
      fill,
      height,
      role,
      width,
    } = { ...defaultFilledIconProps, ...props };

    return (
      <svg
        aria-hidden={ariaHidden}
        aria-label={ariaLabel}
        className={className}
        fill={fill}
        height={height}
        role={role}
        viewBox="0 0 24 24"
        width={width}
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderPaths(paths)}
      </svg>
    );
  };
  Icon.displayName = displayName;
  return Icon;
};
