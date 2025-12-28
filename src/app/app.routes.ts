import { Routes } from '@angular/router';
import { HomePage } from './components/pages/homepage/homepage';
import { AboutPage } from './components/pages/aboutpage/aboutpage';
import { DeveloperManagerComponent} from './components/developer-manager.component'
import { DeveloperSkillsManagerComponent } from './components/developer-skills-manager.component';
import {SprintCapacityComponent} from './components/sprintcapacity.component';


export const routes: Routes = [
    { path: '', component: HomePage },
    { path: 'about', component: AboutPage },
    { path: 'developer', component:DeveloperManagerComponent},
    { path: 'developerskills', component:DeveloperSkillsManagerComponent},
    { path: 'sprintcapacity', component:SprintCapacityComponent}
];
