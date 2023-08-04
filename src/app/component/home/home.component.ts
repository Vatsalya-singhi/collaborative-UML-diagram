import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/service/common.service';
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class HomeComponent {

  public auth: Auth = inject(Auth);
  public common: CommonService = inject(CommonService);
  public router = inject(Router);
  public randomColor = "#000000".replace(/0/g, function () { return (~~(Math.random() * 16)).toString(16); });
  public profilePhoto = this.auth?.currentUser?.photoURL;
  public alive: boolean = true;
  public createRoomForm: FormGroup;
  public joinRoomForm: FormGroup;

  constructor() { }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    this.alive = true;
    this.buildForm();
  }

  public ngAfterViewInit(): void {
    setTimeout(() => {
      document.querySelectorAll('.form-outline').forEach((formOutline) => {
        // @ts-ignore
        new mdb.Input(formOutline).init();
        // @ts-ignore
        new mdb.Input(formOutline).update();
      });
    });
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public onCreate() {
    if (this.createRoomForm.invalid) return;

    const room = this.createRoom.room.value;
    const password = this.createRoom.password.value;
    this.common.setProvider(room, password);
    this.router.navigate(['/editor']);
  }

  public onJoin() {
    if (this.joinRoomForm.invalid) return;

    const room = this.joinRoom.room.value;
    const password = this.joinRoom.password.value;
    this.common.setProvider(room, password);
    this.router.navigate(['/editor']);
  }


  /**
   * HELPER FUNCTIONS
  */

  public async logout() {
    await this.auth.signOut();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  public buildForm() {
    this.createRoomForm = new FormGroup({
      room: new FormControl(crypto.randomUUID(), [Validators.required]),
      password: new FormControl('', [Validators.required, Validators.minLength(5)]),
      editCan: new FormControl(true),
    })

    this.joinRoomForm = new FormGroup({
      room: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required, Validators.minLength(5)]),
      userName: new FormControl(this.auth.currentUser?.displayName),
    })

  }

  public lastRoomCheck() {

  }


  /**
   * GETTERS AND SETTER FUNCTIONS
   */

  get createRoom() { return this.createRoomForm.controls; }
  get joinRoom() { return this.joinRoomForm.controls; }

}
