import { Component, computed, inject } from '@angular/core';
import { NAV_LINKS, PROFILE } from '../core/portfolio.data';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-nav',
  templateUrl: './nav.html',
  styleUrl: './nav.scss',
})
export class Nav {
  private readonly themes = inject(ThemeService);

  protected readonly profile = PROFILE;
  protected readonly links = NAV_LINKS;
  protected readonly isDark = computed(() => this.themes.theme() === 'dark');

  protected toggleTheme(): void {
    this.themes.toggle();
  }
}
