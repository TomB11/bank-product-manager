import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconName } from '../../common/types/icon-name.type';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(19);
}
