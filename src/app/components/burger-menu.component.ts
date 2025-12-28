// burger-menu.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';

export interface NavLink {
  label: string;
  path: string;
  icon?: string;
}

@Component({
  selector: 'app-burger-menu',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatDividerModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #drawer 
                   class="sidenav" 
                   [attr.role]="'navigation'"
                   [mode]="'over'"
                   [opened]="false">
        <mat-toolbar color="primary" class="sidenav-header">
          <span>{{ appTitle }}</span>
          <button mat-icon-button (click)="drawer.close()">
            <mat-icon>close</mat-icon>
          </button>
        </mat-toolbar>

        <mat-nav-list>
          <a mat-list-item 
             *ngFor="let link of navLinks"
             [routerLink]="link.path"
             routerLinkActive="active-link"
             (click)="drawer.close()">
            <mat-icon *ngIf="link.icon" matListItemIcon>{{ link.icon }}</mat-icon>
            <span matListItemTitle>{{ link.label }}</span>
          </a>
        </mat-nav-list>

        <mat-divider></mat-divider>

        <mat-nav-list *ngIf="secondaryLinks && secondaryLinks.length > 0">
          <div class="secondary-section">
            <a mat-list-item 
               *ngFor="let link of secondaryLinks"
               [routerLink]="link.path"
               routerLinkActive="active-link"
               (click)="drawer.close()">
              <mat-icon *ngIf="link.icon" matListItemIcon>{{ link.icon }}</mat-icon>
              <span matListItemTitle>{{ link.label }}</span>
            </a>
          </div>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          <button mat-icon-button (click)="drawer.toggle()">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="toolbar-title">{{ appTitle }}</span>
          <span class="spacer"></span>
          
          <!-- Actions supplémentaires dans la toolbar -->
          <ng-content select="[toolbar-actions]"></ng-content>
        </mat-toolbar>

        <div class="content">
            <main>
                <router-outlet></router-outlet>
            </main>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }

    .sidenav {
      width: 280px;
    }

    .sidenav-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 16px;
      position: sticky;
      top: 0;
      z-index: 2;
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 2;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .toolbar-title {
      margin-left: 16px;
      font-size: 20px;
      font-weight: 500;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .content {
      padding: 20px;
      min-height: calc(100vh - 64px);
      background-color: #f5f5f5;
    }

    mat-nav-list {
      padding-top: 8px;
    }

    .active-link {
      background-color: rgba(63, 81, 181, 0.12);
      color: #3f51b5;
    }

    .active-link mat-icon {
      color: #3f51b5;
    }

    a[mat-list-item] {
      height: 48px;
      transition: background-color 0.2s;
    }

    a[mat-list-item]:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    .secondary-section {
      margin-top: 8px;
    }

    mat-divider {
      margin: 8px 0;
    }

    mat-icon[matListItemIcon] {
      color: rgba(0, 0, 0, 0.54);
      margin-right: 16px;
    }

    @media (max-width: 600px) {
      .toolbar-title {
        font-size: 18px;
      }
      
      .content {
        padding: 12px;
      }
    }
  `]
})
export class BurgerMenuComponent {
  @Input() appTitle: string = 'Mon Application';
  @Input() navLinks: NavLink[] = [];
  @Input() secondaryLinks?: NavLink[];
}

