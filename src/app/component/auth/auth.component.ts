import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent {

  public loginflag: boolean = true;

  public loginForm: FormGroup;
  public registerForm: FormGroup;

  constructor() {

  }

  public ngOnInit(): void {
    this.buildLoginForm();
    this.buildRegisterForm();
  }

  public buildLoginForm() {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      rememberMe: new FormControl(false),
    });
  }

  public buildRegisterForm() {
    this.registerForm = new FormGroup({
      firstName: new FormControl('', [Validators.required]),
      lastName: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
  }


  public onLoginSubmit() {
    if (this.loginForm.invalid) {
      return;
    }
  }

  public onRegisterSubmit() {
    if (this.registerForm.invalid) {
      return;
    }
  }


  public toggleSwitch() {
    this.loginflag = !this.loginflag;
  }


  /**
   * GETTERS AND SETTER FUNCTIONS
   */

  get login() { return this.loginForm.controls; }
  get register() { return this.registerForm.controls; }

}
