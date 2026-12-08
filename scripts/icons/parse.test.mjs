import assert from 'node:assert/strict';
import { test } from 'node:test';

import { iconName, parseTablerSvg } from './parse.mjs';

const svg = (inner) =>
  `<svg\n  xmlns="http://www.w3.org/2000/svg"\n  viewBox="0 0 24 24"\n>\n  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n${inner}\n</svg>\n`;

test('iconName PascalCases the file name and adds the suffix', () => {
  assert.equal(iconName('arrow-up-right', 'Icon'), 'ArrowUpRightIcon');
  assert.equal(iconName('a-b-2', 'Icon'), 'AB2Icon');
  assert.equal(iconName('home', 'FilledIcon'), 'HomeFilledIcon');
});

test('iconName refuses names that are no valid identifier or file name', () => {
  assert.throws(() => iconName('2fa', 'Icon'), /start with a letter/);
  assert.throws(() => iconName('Bad_Name', 'Icon'), /unexpected icon file name/);
});

test('parseTablerSvg drops the bounding box and keeps each path', () => {
  assert.deepEqual(parseTablerSvg(svg('  <path d="M1 1h2" />\n  <path d="M3 3h4" />'), 'x'), [
    'M1 1h2',
    'M3 3h4',
  ]);
});

test('parseTablerSvg keeps attributes a path sets itself', () => {
  assert.deepEqual(
    parseTablerSvg(svg('  <path d="M1 1h2" fill="currentColor" stroke="none" />'), 'x'),
    [['M1 1h2', { fill: 'currentColor', stroke: 'none' }]]
  );
});

test('parseTablerSvg throws on shapes it does not know', () => {
  assert.throws(
    () => parseTablerSvg(svg('  <circle cx="1" cy="1" r="1" />'), 'x'),
    /unexpected content/
  );
  assert.throws(
    () => parseTablerSvg(svg('  <path d="M1 1" transform="scale(2)" />'), 'x'),
    /unexpected path attribute transform/
  );
  assert.throws(() => parseTablerSvg(svg(''), 'x'), /no paths/);
});
