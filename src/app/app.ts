import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatTabsModule} from '@angular/material/tabs';
import { BurgerMenuComponent, NavLink } from './components/burger-menu.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatButtonModule, MatSidenavModule, MatTabsModule, BurgerMenuComponent,MatIconModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('electron-angular-app-v2');

  mainLinks: NavLink[] = [
    { label: 'Accueil', path: '/', icon: 'home' },
    { label: 'Equipe', path: '/developer', icon: 'people' },
    { label: 'EquipeV2', path: '/developerskills', icon: 'people' },
    { label:'SprintCapacity', path:'/sprintcapacity', icon: 'people'}
    //{ label: 'Développeurs', path: '/developers', icon: 'people' },
    //{ label: 'Projets', path: '/projects', icon: 'folder' },
    //{ label: 'Statistiques', path: '/stats', icon: 'bar_chart' },
    //{ label: 'Calendrier', path: '/calendar', icon: 'event' }
  ];

  settingsLinks: NavLink[] = [
    //{ label: 'Paramètres', path: '/settings', icon: 'settings' },
    //{ label: 'Aide', path: '/help', icon: 'help' },
    { label: 'À propos', path: '/about', icon: 'info' }
  ];

  constructor() {}

}
