import { Component, input } from '@angular/core';
@Component({
  selector: 'app-icon',
  template: `<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <use [attr.href]="'/assets/icons/interface.svg#' + name()" />
  </svg>`,
  styles:
    ':host{display:inline-flex;flex-shrink:0;vertical-align:middle}svg{width:18px;height:18px}',
})
export class Icon {
  name = input.required<string>();
}
