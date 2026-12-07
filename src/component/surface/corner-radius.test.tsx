import { screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import { Modal } from '../../control/modal/index.js';
import { Popover } from '../../control/popover/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Alert } from '../alert/index.js';
import { alertInset } from '../alert/style.js';
import { CardRow } from '../card-row/index.js';
import { ROW_PADDING } from '../card-row/style.js';
import { Card } from '../card/index.js';
import { cardInset, cardPadding } from '../card/style.js';
import { Page } from '../page/index.js';
import { Surface, sumLengths, useCornerRadius } from './index.js';

const Corner = ({ id = 'corner' }: { id?: string }) => (
  <span data-testid={id}>{useCornerRadius()}</span>
);
const InPopover = () => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchorRef}>Anchor</span>
      <Popover anchorRef={anchorRef} open>
        <Corner id="popover" />
      </Popover>
    </>
  );
};
const corner = (id = 'corner') => screen.getByTestId(id).textContent;

/** The row element: the corner probe's parent. */
const rowOf = (id = 'corner') => screen.getByTestId(id).parentElement!;

describe('useCornerRadius', () => {
  it('is 9px in a CardRow on the page: 16px − (1px border + 6px padding)', () => {
    renderWithProviders(
      <Page>
        <CardRow>
          <Corner />
        </CardRow>
      </Page>
    );
    expect(corner()).toBe('9px');
  });

  it('a large CardRow on the page subtracts its larger inset: 16px − (1px + space.xl)', () => {
    renderWithProviders(
      <Page>
        <CardRow size="large">
          <Corner />
        </CardRow>
      </Page>
    );
    expect(corner()).toBe(
      `max(0px, ${lightTheme.radius.lg} - ${sumLengths('1px', lightTheme.space.xl)})`
    );
  });

  it('is 1px in a CardRow inside a Card: 8px − 7px', () => {
    renderWithProviders(
      <Page>
        <Card>
          <CardRow>
            <Corner />
          </CardRow>
        </Card>
      </Page>
    );
    expect(corner()).toBe('1px');
  });

  it('clamps to 0px in a CardRow two levels in: 4px − 7px', () => {
    renderWithProviders(
      <Page>
        <Card>
          <Card>
            <CardRow>
              <Corner />
            </CardRow>
          </Card>
        </Card>
      </Page>
    );
    expect(corner()).toBe('0px');
  });

  it('takes the CardRow inset from the row’s own border and padding', () => {
    renderWithProviders(
      <Page>
        <CardRow>
          <Corner />
        </CardRow>
      </Page>
    );
    const style = getComputedStyle(rowOf());
    expect(style.paddingTop).toBe(ROW_PADDING);
    expect(style.paddingLeft).toBe(ROW_PADDING);
    const inset = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
    expect(corner()).toBe(`${parseFloat(style.borderRadius) - inset}px`);
  });

  it('in a Card subtracts the border and the body padding of its size', () => {
    renderWithProviders(
      <Page>
        <Card>
          <Corner id="large" />
        </Card>
        <Card size="small">
          <Corner id="small" />
        </Card>
      </Page>
    );
    const { radius } = lightTheme;
    expect(corner('large')).toBe(`max(0px, ${radius.lg} - ${cardInset(lightTheme, 'large')})`);
    expect(cardInset(lightTheme, 'large')).toBe(`calc(1px + ${lightTheme.space.xl})`);
    // A small card is md + 1px with 1px border and 1px padding.
    expect(corner('small')).toBe(`max(0px, calc(${radius.md} + 1px) - 2px)`);
    // The body that holds the content has the padding the inset counts.
    expect(getComputedStyle(rowOf('large')).padding).toBe(cardPadding(lightTheme, 'large'));
    expect(getComputedStyle(rowOf('small')).padding).toBe(cardPadding(lightTheme, 'small'));
  });

  it('in an Alert subtracts its border and padding', () => {
    renderWithProviders(
      <Page>
        <Alert tone="info">
          <Corner />
        </Alert>
      </Page>
    );
    expect(alertInset(lightTheme)).toBe(`calc(1px + ${lightTheme.space.lg})`);
    expect(corner()).toBe(`max(0px, ${lightTheme.radius.lg} - ${alertInset(lightTheme)})`);
  });

  it('follows the nearest surface', () => {
    renderWithProviders(
      <Page>
        <CardRow>
          <Corner id="row" />
          <Card size="small">
            <Corner id="card" />
          </Card>
        </CardRow>
        <Card>
          <CardRow>
            <Corner id="inner-row" />
          </CardRow>
        </Card>
      </Page>
    );
    expect(corner('row')).toBe('9px');
    // The small Card sits at depth 1 in the row: sm + 1px.
    expect(corner('card')).toBe(`max(0px, calc(${lightTheme.radius.sm} + 1px) - 2px)`);
    expect(corner('inner-row')).toBe('1px');
  });

  it('does not reach past a surface that gives no corner: the depth radius there', () => {
    renderWithProviders(
      <Page>
        <CardRow>
          <Surface>
            <Corner id="surface" />
          </Surface>
        </CardRow>
        <Corner id="page" />
        <InPopover />
        <Modal open onClose={() => {}} title="Dialog">
          <Corner id="modal" />
        </Modal>
      </Page>
    );
    expect(corner('surface')).toBe(lightTheme.radius.sm);
    expect(corner('page')).toBe(lightTheme.radius.lg);
    expect(corner('popover')).toBe(lightTheme.radius.sm);
    expect(corner('modal')).toBe(lightTheme.radius.md);
  });

  it('is radius.md with no surface above', () => {
    renderWithProviders(<Corner />);
    expect(corner()).toBe(lightTheme.radius.md);
  });
});

describe('sumLengths', () => {
  it('adds px lengths as px and anything else as calc()', () => {
    expect(sumLengths('1px', '6px')).toBe('7px');
    expect(sumLengths('1px', '0.75rem')).toBe('calc(1px + 0.75rem)');
  });
});
