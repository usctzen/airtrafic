/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Définition centralisée des curseurs SVG 3D (normal, survol d'élément interactif, déplacement).
 */
(function (root) {
  'use strict';

  const CURSOR_PLANE =
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E` +
    `%3Cdefs%3E%3Cfilter id='cs' x='-30%25' y='-30%25' width='160%25' height='160%25'%3E` +
    `%3CfeDropShadow dx='2' dy='3' stdDeviation='1.5' flood-color='%23000000' flood-opacity='0.6'/%3E%3C/filter%3E%3C/defs%3E` +
    `%3Cg filter='url(%23cs)'%3E` +
    `%3Cpath d='M 3 3 L 28 11 L 17 17 Z' fill='%230033cc' stroke='%23001a66' stroke-width='0.8' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M 3 3 L 17 17 L 11 28 Z' fill='%230055ff' stroke='%230022aa' stroke-width='0.8' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M 4 4 L 22 9.5 L 14 13.5 Z' fill='%2388bbff' opacity='0.65'/%3E` +
    `%3Cline x1='3' y1='3' x2='17' y2='17' stroke='%23ffffff' stroke-width='1' stroke-linecap='round'/%3E` +
    `%3Cpath d='M 3 3 L 28 11 L 17 17 L 11 28 Z' fill='none' stroke='%2366aaff' stroke-width='0.8' stroke-linejoin='round'/%3E` +
    `%3C/g%3E%3C/svg%3E") 3 3, default`;

  const CURSOR_PLANE_HOVER =
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E` +
    `%3Cdefs%3E%3Cfilter id='csh' x='-30%25' y='-30%25' width='160%25' height='160%25'%3E` +
    `%3CfeDropShadow dx='2' dy='3' stdDeviation='2' flood-color='%23ffd000' flood-opacity='0.8'/%3E%3C/filter%3E%3C/defs%3E` +
    `%3Cg filter='url(%23csh)'%3E` +
    `%3Cpath d='M 3 3 L 28 11 L 17 17 Z' fill='%230044ee' stroke='%23ffd000' stroke-width='1' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M 3 3 L 17 17 L 11 28 Z' fill='%230066ff' stroke='%23ffd000' stroke-width='1' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M 4 4 L 22 9.5 L 14 13.5 Z' fill='%23ffffff' opacity='0.75'/%3E` +
    `%3Cline x1='3' y1='3' x2='17' y2='17' stroke='%23ffd000' stroke-width='1.2' stroke-linecap='round'/%3E` +
    `%3Cpath d='M 3 3 L 28 11 L 17 17 L 11 28 Z' fill='none' stroke='%23ffd000' stroke-width='1.2' stroke-linejoin='round'/%3E` +
    `%3C/g%3E%3C/svg%3E") 3 3, pointer`;

  const Cursors = {
    PLANE: CURSOR_PLANE,
    PLANE_HOVER: CURSOR_PLANE_HOVER,
    GRABBING: 'grabbing'
  };

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.Cursors = Cursors;
})(typeof window !== 'undefined' ? window : globalThis);
