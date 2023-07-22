import { Component } from '@angular/core';
import { CommonService } from 'src/app/shared/common.service';

@Component({
  selector: 'app-diagram-builder',
  templateUrl: './diagram-builder.component.html',
  styleUrls: ['./diagram-builder.component.scss']
})
export class DiagramBuilderComponent {

  // public sendArr: minijob[] = [];
  // public recieveArr: minijob[] = [];
  // public sendMap = null;
  // public recieveMap = null;
  // public type: string = "";

  constructor(public common: CommonService) { }

  public ngOnDestroy(): void {
    // this.common.disconnectProvider();
    // this.common.removeEventListener();
  }

  public createRoom() {
    // this.type = "create";
    // this.common.setProvider("room", "room");

    // setInterval(() => {
    // let flag = Math.floor(Math.random() * 2);
    // if (flag === 0) {
    //   this.common.deleteMap();
    // } else {
    //   let num: number = Math.floor(Math.random() * 10);
    //   this.common.setMap(num);
    // }
    // if (flag == 0 && this.sendArr.length > 0) {
    //   let index = Math.floor(Math.random() * this.sendArr.length - 1);
    //   this.sendArr.splice(index + 1, 1);
    //   this.common.deleteYJob(index);
    // } else {
    //   let num: number = Math.floor(Math.random() * 10);
    //   let obj: minijob = {
    //     key: String.fromCharCode(97 + num),
    //     value: num,
    //   }
    //   this.sendArr.push(obj);
    //   this.common.pushYJob([obj]);
    // }
    // }, 5000);

    // this.observeChanges();
  }

  public joinRoom() {
    // this.type = "join";
    // this.common.setProvider("room", "room");
    // this.observeChanges();

    // setInterval(() => {
    //   let flag = Math.floor(Math.random() * 2);
    //   if (flag == 0) {
    //     this.randomFireFromJoin();
    //   } else {
    //     this.randomUpdateFromJoin();
    //   }
    // }, 3000)
  }

  public observeChanges() {
    // this.common.observeChanges()
    //   .subscribe((object: any) => {
    //     console.log("-------------------------")
    //     console.log(JSON.stringify(object.delta));
    //     console.log(JSON.stringify(object.array));
    //     console.log("-------------------------")
    //     if (this.type == "create") {
    //       // this.sendArr = object.array;
    //       this.sendMap = object.array;
    //     }
    //     if (this.type == "join") {
    //       // this.recieveArr = object.array;
    //       this.recieveMap = object.array;
    //     }
    //   })
  }


  public randomFireFromJoin() {
    // let flag = Math.floor(Math.random() * 2);
    // console.warn("RANDOM FIRE FROM JOIN");
    // if (flag === 0) {
    //   this.common.deleteMap();
    // } else {
    //   let num: number = Math.floor(Math.random() * 10);
    //   this.common.setMap(num);
    // }
    // if (flag == 0 && this.recieveArr.length > 0) {
    //   let index = Math.floor(Math.random() * this.recieveArr.length - 1);
    //   this.recieveArr.splice(index + 1, 1);
    //   this.common.deleteYJob(index);
    // } else {
    //   let num: number = Math.floor(Math.random() * 10);
    //   let obj: minijob = {
    //     key: String.fromCharCode(97 + num),
    //     value: num,
    //   }
    //   this.recieveArr.push(obj);
    //   this.common.pushYJob([obj]);
    // }

  }

  public randomUpdateFromJoin() {

    // let flag = Math.floor(Math.random() * 2);
    // console.warn("RANDOM FIRE FROM JOIN");
    // if (flag === 0) {
    //   this.common.deleteMap();
    // } else {
    //   let num: number = Math.floor(Math.random() * 10);
    //   this.common.setMap(num);
    // }
    // let flag = Math.floor(Math.random() * 2);
    // if (flag == 0 && this.recieveArr.length > 0) {
    //   console.error("RANDOM UPDATE FROM JOIN");
    //   let index = Math.floor(Math.random() * this.recieveArr.length - 1);
    //   let job = this.recieveArr[index + 1];
    //   let modJob: minijob = {
    //     key: String(job.key).toUpperCase(),
    //     value: -1 * job.value,
    //   }
    //   this.recieveArr.splice(index + 1, 1, modJob);
    //   this.common.updateYJob(index, [modJob]);
    // }

  }

}
