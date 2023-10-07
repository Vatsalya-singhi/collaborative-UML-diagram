import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { DialogService } from 'src/app/shared/component/dialog';
import { ToastService } from 'src/app/shared/component/toast';
import { CommonService } from 'src/app/shared/service/common.service';
import { LoggerService } from 'src/app/shared/service/logger.service';
import { SocketService } from 'src/app/shared/service/socket.service';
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
  public router: Router = inject(Router);
  public randomColor: string = "#000000".replace(/0/g, function () { return (~~(Math.random() * 16)).toString(16); });
  public profilePhoto = this.auth?.currentUser?.photoURL;
  public alive: boolean = true;
  public createRoomForm: FormGroup;
  public joinRoomForm: FormGroup;
  public common: CommonService = inject(CommonService);
  public toastService: ToastService = inject(ToastService);
  public dialogService: DialogService = inject(DialogService);
  public socketService: SocketService = inject(SocketService);
  public loggerService: LoggerService = inject(LoggerService);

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

    this.lastRoomCheck();
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }

  /**
   * PUBLIC FUNCTIONS
  */

  public onCreate(): void {
    if (this.createRoomForm.invalid) return;

    const room = this.createRoom.room.value;
    const password = this.createRoom.password.value;
    const editCan = this.createRoom.editCan.value;

    const dialogRef = this.dialogService.show({ type: "loader", text: "Setting up the essentials..." });
    this.socketService
      .createRoom(room, password, editCan, this.auth.currentUser?.uid ?? "", this.auth.currentUser?.photoURL ?? "", this.auth.currentUser?.displayName ?? "")
      .then((data) => {
        dialogRef.close();
        this.toastService.show({ type: "success", text: data.message, });
        if (data.type === 'success') {
          // save locally
          this.saveRoomLocally({ room: room, password: password });
          // set configuration
          this.socketService.configuration.id = data?.user?.id ?? null;
          // set providers for yjs
          this.common.setProvider(room, password);
          // redirect to editor page
          this.router.navigate(['/editor']);
        } else {
          localStorage.removeItem('room');
        }
      })
      .catch(async (err) => {
        dialogRef.close();
        await this.loggerService.log({
          error: err.message,
          type: 'create-room',
          createdAt: new Date(),
        });
        this.toastService.show({ type: "error", text: err?.message ?? "Please try again." });
      })
  }

  public onJoin(): void {
    if (this.joinRoomForm.invalid) return;

    const room = this.joinRoom.room.value;
    const password = this.joinRoom.password.value;
    const userName = this.auth.currentUser?.displayName ?? this.joinRoom.userName.value;

    const dialogRef = this.dialogService.show({ type: "loader", text: "Joining Room..." });
    this.socketService
      .joinRoom(room, password, userName, 'joinee', this.auth.currentUser?.uid ?? "", this.auth.currentUser?.photoURL ?? "",)
      .then(async (data) => {
        dialogRef.close();
        this.toastService.show({ type: "success", text: data.message, });
        if (data.type === 'success') {
          // save locally
          this.saveRoomLocally({ room: room, password: password });
          // set configuration
          this.socketService.configuration.id = data.user ? data.user.id : null;
          // set providers for yjs
          this.common.setProvider(room, password);
          // redirect to editor page
          this.router.navigate(['/editor']);
        } else {
          localStorage.removeItem('room');
        }
      }).catch(async (err) => {
        dialogRef.close();
        await this.loggerService.log({
          error: err.message,
          type: 'join-room',
          createdAt: new Date(),
        });
        this.toastService.show({ type: "error", text: err?.message ?? "Please try again." });
      })
  }


  /**
   * HELPER FUNCTIONS
  */

  public async logout(): Promise<void> {
    await this.auth.signOut();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  public buildForm(): void {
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

  public copyToClipboard(value: string): void {
    navigator.clipboard.writeText(value)
      .then(() => {
        this.toastService.show({
          text: 'Room Details Copied!',
          type: 'info',
        });
      })
      .catch((error) => {
        this.toastService.show({
          text: 'Error could not copy to Clipboard!',
          type: "error",
        });
      });
  }

  public lastRoomCheck(): void {
    const obj = JSON.parse(localStorage.getItem("room") ?? "{}");
    if (!obj?.room || !obj?.password) return;

    const room = obj.room;
    const password = obj.password;
    const dialogRef = this.dialogService.show({
      type: 'confirm',
      header: "Alert",
      text: `Do you want to rejoin ${room} ??`,
      templateContext: {
        buttons: [
          {
            text: 'No',
            cssClass: 'primary',
            value: false,
            handler: () => false
          }, {
            text: 'Yes',
            cssClass: 'primary',
            value: true,
            handler: () => true
          }
        ],
      }
    });

    const subscription = dialogRef.onDidDismiss()
      .pipe(finalize(() => { subscription.unsubscribe() }))
      .subscribe((response: { result: any }) => {
        if (!response.result) { // handle false and null case
          localStorage.removeItem('room');
          return;
        }

        // switch tabs -> fill form -> submit join
        document.getElementById("ex1-tab-2")?.click();
        this.joinRoomForm.patchValue({ room, password })
        this.joinRoomForm.markAsPristine();
        this.joinRoomForm.markAsUntouched();
        this.onJoin();

      })

  }

  public saveRoomLocally(config: { room: string, password: string }): void {
    localStorage.setItem('room', JSON.stringify({
      room: config.room,
      password: config.password
    }));
  }

  /**
   * GETTERS AND SETTER FUNCTIONS
   */

  get createRoom() { return this.createRoomForm.controls; }
  get joinRoom() { return this.joinRoomForm.controls; }

}
