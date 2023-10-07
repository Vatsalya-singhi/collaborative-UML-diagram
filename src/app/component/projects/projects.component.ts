import { BehaviorSubject, Observable, debounceTime, finalize, map, takeWhile } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from 'src/app/shared/component/dialog';
import { ToastService } from 'src/app/shared/component/toast';
import { CommonService } from 'src/app/shared/service/common.service';
import { FirestoreService } from 'src/app/shared/service/firestore.service';
import { LoggerService } from 'src/app/shared/service/logger.service';
import { SocketService } from 'src/app/shared/service/socket.service';
import * as _ from "lodash";
import * as moment from "moment";
import { OrderByDirection, Timestamp } from '@angular/fire/firestore';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class ProjectsComponent {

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
  public firestore: FirestoreService = inject(FirestoreService);

  public previewsrc: string = "";
  public previewTitle: string = "";

  public loading: boolean = true;

  public items: payload[] = [];
  public filteredItems: payload[] = [];
  public search$ = new BehaviorSubject<string>("");
  public orderByProp1 = "lower_name";
  public orderByProp1Value: OrderByDirection = "asc";
  public orderByProp2: string = "updatedOn";
  public orderByProp2Value: OrderByDirection = "asc";

  constructor() { }

  /**
   * LIFECYCLE FUNCTIONS
  */

  public ngOnInit(): void {
    this.alive = true;
    this.search$
      .pipe(debounceTime(500))
      .pipe(takeWhile(() => this.alive))
      .subscribe((searchTerm: string) => {
        this.fetchProjects(searchTerm);
      })
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }


  /**
   * PUBLIC FUNCTIONS
  */

  public fetchProjects(searchTerm: string) {
    this.loading = true;
    let obs$: Observable<any>;
    if (searchTerm.length === 0) {
      obs$ = this.firestore.queryDocWithMatchingField("records", "user", "==", this.auth.currentUser?.uid as string, this.orderByProp1, this.orderByProp1Value, this.orderByProp2, this.orderByProp2Value);
    } else {
      obs$ = this.firestore.queryDocWith3MatchingFields("records", "user", "==", this.auth.currentUser?.uid as string, "lower_name", '>=', searchTerm, "lower_name", '<=', searchTerm + '~', this.orderByProp1, this.orderByProp1Value, this.orderByProp2, this.orderByProp2Value);
    }
    obs$.pipe(takeWhile(() => this.alive))
      .subscribe((records: payload[]) => {
        this.loading = false;
        this.items = records;
        this.filteredItems = records;
      })
  }

  public oninput(event: any) {
    const value = (event.target.value as string);
    this.search$.next(value);
  }

  public sortBy(prop: string) {
    if (this.orderByProp1 == prop) {
      this.orderByProp1Value = (this.orderByProp1Value === "asc") ? "desc" : "asc";
    }
    if (this.orderByProp2 == prop) {
      this.orderByProp2Value = (this.orderByProp2Value === "asc") ? "desc" : "asc";
    }
    this.fetchProjects(this.search$.value);
  }


  public previewImage(item: payload) {
    this.previewsrc = item.src;
    this.previewTitle = item.name;
  }

  public exportAsJsonFile(item: payload) {
    var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(item.data);
    var downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", item.name + ".json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  public launchRoom(item: payload) {
    const room = item.id;
    const password = item.id;
    const editCan = true;

    const dialogRef = this.dialogService.show({ type: "loader", text: "Setting up the essentials..." });
    this.socketService
      .createRoom(room, password, editCan, this.auth.currentUser?.uid ?? "", this.auth.currentUser?.photoURL ?? "", this.auth.currentUser?.displayName ?? "")
      .then((data) => {
        dialogRef.close();
        this.toastService.show({ type: "success", text: data.message, });
        if (data.type === 'success') {
          // set configuration
          this.socketService.configuration.id = data?.user?.id ?? null;
          // set providers for yjs
          this.common.setProvider(room, password);
          // set localStorage
          localStorage.setItem("launch-room", item.data);
          // redirect to editor page
          this.router.navigate(['/editor']);
        }
      })
      .catch(async (err) => {
        dialogRef.close();
        await this.loggerService.log({
          error: err.message,
          type: 'launch-room',
          createdAt: new Date(),
        });
        this.toastService.show({ type: "error", text: err?.message ?? "Please try again." });
      })
  }

  public deleteProject(item: payload) {

    const dialogRef = this.dialogService.show({
      type: 'confirm',
      header: "Alert",
      text: `Do you want to delete this project ?`,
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
      .subscribe(async (response: { result: any }) => {
        // handle false and null case
        if (!response.result) return;

        this.firestore.deleteDocument("records", item.id).then(() => {
          this.toastService.show({ type: "success", text: "Project deleted successfully!", })
        }).catch((err) => {
          this.toastService.show({ type: "error", text: "Error occured, Try again!", })
        })

      });

  }

  /**
   * HELPER FUNCTIONS
  */

  public async logout(): Promise<void> {
    await this.auth.signOut();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}


export interface payload {
  id: any;
  user: string;
  updatedOn: Timestamp;
  name: string;
  lower_name: string;
  src: string;
  data: string;
}
