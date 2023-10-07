import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-master',
  templateUrl: './master.component.html',
  styleUrls: ['./master.component.scss'],
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class MasterComponent {


  public auth: Auth = inject(Auth);
  public router: Router = inject(Router);
  public randomColor: string = "#000000".replace(/0/g, function () { return (~~(Math.random() * 16)).toString(16); });
  public profilePhoto = this.auth?.currentUser?.photoURL;
  public alive: boolean = true;


  constructor() { }


  /**
   * HELPER FUNCTIONS
  */

  public async logout(): Promise<void> {
    await this.auth.signOut();
    localStorage.clear();
    this.router.navigate(['/login']);
  }


}
