import { Component, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {

  public auth: Auth = inject(Auth);
  public router = inject(Router);
  public randomColor = "#000000".replace(/0/g, function () { return (~~(Math.random() * 16)).toString(16); });

  public profilePhoto = this.auth?.currentUser?.photoURL;

  constructor() { }



  public async logout() {
    await this.auth.signOut();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}
