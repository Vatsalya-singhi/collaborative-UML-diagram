import { Injectable, inject } from '@angular/core';
import { Firestore, doc, collection, CollectionReference, DocumentData, collectionData, deleteDoc, docData, limitToLast, orderBy, query, setDoc, where, OrderByDirection } from '@angular/fire/firestore';
import { Observable, map, shareReplay } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {

  private db: Firestore = inject(Firestore);

  public classes: any = {};

  constructor() { }

  /**************************************************************
   ****************Collection Functions***************************
   *************************************************************/

  public newId(): string {
    return doc(collection(this.db, 'id')).id;
  }

  public queryDocWithMatchingField(collectionName: string, fieldName: string, condition: any, value: any, orderByProp1: string, orderByProp1Value: OrderByDirection, orderByProp2: string, orderByProp2Value: OrderByDirection): Observable<any> {
    const collectionRef: CollectionReference<DocumentData> = collection(this.db, collectionName);
    const q = query(collectionRef, where(fieldName, condition, value), orderBy(orderByProp1, orderByProp1Value), orderBy(orderByProp2, orderByProp2Value));
    return collectionData(q)
      .pipe(shareReplay(1));
  }

  public getAllDocuments(className: string, collectionName: string): Observable<any> {
    const collectionRef: CollectionReference<DocumentData> = collection(this.db, collectionName);
    const q = query(collectionRef);
    return collectionData(q)
      .pipe(
        map((data: DocumentData[]) => {
          return data.map((d: DocumentData) => new this.classes[className](d));
        })
        , shareReplay(1));
  }

  public fetchDocumentInCollection(collectionName: string, id: string): Observable<any> {
    const userRef = doc(this.db, `${collectionName}/${id}`);
    return docData(userRef);
  }

  public fetchAllDocFromCollection(className: string, collectionName: string): Observable<any[]> {
    const collectionRef = collection(this.db, collectionName);
    const q = query(collectionRef);
    return collectionData(q)
      .pipe(
        map((data: DocumentData[]) => {
          return data.map((d: DocumentData) => new this.classes[className](d));
        })
        , shareReplay(1));
  }

  public fetchDocByIdFromCollection(collectionName: string, documentId: string): Observable<any> {
    const docRef = doc(this.db, collectionName, documentId);
    return docData(docRef);
  }

  public queryDocWith2MatchingFields(className: string, collectionName: string, fieldName1: string, condition1: any, value1: any, fieldName2: string, condition2: any, value2: any): Observable<any[]> {
    const collectionRef = collection(this.db, collectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2));
    return collectionData(q)
      .pipe(
        map((data: DocumentData[]) => {
          return data; // data.map((d: DocumentData) => new this.classes[className](d));
        })
        , shareReplay(1));
  }

  public queryDocWith3MatchingFields(collectionName: string, fieldName1: string, condition1: any, value1: string, fieldName2: string, condition2: any, value2: string, fieldName3: string, condition3: any, value3: string, orderByProp1: string, orderByProp1Value: OrderByDirection, orderByProp2: string, orderByProp2Value: OrderByDirection): Observable<any[]> {
    const collectionRef = collection(this.db, collectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2), where(fieldName3, condition3, value3), orderBy(orderByProp1, orderByProp1Value), orderBy(orderByProp2, orderByProp2Value));
    return collectionData(q)
      .pipe(shareReplay(1));
  }

  public updateDocument(collectionName: string, documentId: string, payload: any): Promise<void> {
    const docRef = doc(this.db, collectionName, documentId);
    return setDoc(docRef, { ...payload }, { merge: true });
  }

  public deleteDocument(collectionName: string, id: string): Promise<void> {
    const docRef = doc(this.db, collectionName, id);
    return deleteDoc(docRef);
  }

  /**************************************************************
   ****************Subcollection Functions*********************************
   *************************************************************/

  public fetchSubCollection(className: string, collectionName: string, documentId: string, subCollectionName: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName);
    const q = query(collectionRef);
    return collectionData(q)
      .pipe(
        map((data: DocumentData[]) => {
          return data.map((d: DocumentData) => new this.classes[className](d));
        })
        , shareReplay(1));
  }

  public fetchSubCollectionByLimit(className: string, collectionName: string, documentId: string, subCollectionName: string, limiter: number): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName);
    const q = query(collectionRef, orderBy('createdAt', 'desc'), limitToLast(limiter));
    return collectionData(q)
      .pipe(
        map((data: DocumentData[]) => {
          return data.map((d: DocumentData) => new this.classes[className](d));
        })
        , shareReplay(1));
  }

  public fetchDocumentInSubCollection(className: string, collectionName: string, documentId: string, subCollectionName: string, documentId2: string): Observable<any> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2);
    return docData(docRef).pipe(
      map((data: any) => new this.classes[className](data))
      , shareReplay(1)
    );
  }

  public querysubcollectionMatchingField(collectionName: string, documentId: string, subCollectionName: string, fieldName1: string, condition1: any, value1: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1));
    return collectionData(q);
  }

  public querysubcollection2MatchingField(collectionName: string, documentId: string, subCollectionName: string, fieldName1: string, condition1: any, value1: string, fieldName2: string, condition2: any, value2: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2));
    return collectionData(q);
  }

  public querysubcollection3MatchingField(collectionName: string, documentId: string, subCollectionName: string, fieldName1: string, condition1: any, value1: string, fieldName2: string, condition2: any, value2: string, fieldName3: string, condition3: any, value3: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2), where(fieldName3, condition3, value3));
    return collectionData(q);
  }

  public updateSubCollection(collectionName: string, documentId: string, subCollectionName: string, documentId2: string, payload: any): Promise<void> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2);
    return setDoc(docRef, { ...payload }, { merge: true });
  }

  public deleteDocumentInSubCollection(collectionName: string, subCollectionName: string, documentId: string, documentId2: string): Promise<void> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2);
    return deleteDoc(docRef);
  }

  /**************************************************************
   ****************GrandSubCollection Functions*********************************
   *************************************************************/

  public fetchGrandSubCollection(className: string, collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName);
    return collectionData(collectionRef)
      .pipe(
        map((data: DocumentData[]) => data.map(d => new this.classes[className](d)))
        , shareReplay(1)
      );
  }

  public fetchDocumentInGrandSubCollection(className: string, collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, documentId3: string): Observable<any> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName, documentId3);
    return docData(docRef)
      .pipe(
        map((data: any) => {
          if (!data) {
            return null;
          }
          return new this.classes[className](data);
        })
        , shareReplay(1)
      );
  }

  public queryGrandSubcollectionMatchingField(collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, fieldName1: string, condition1: any, value1: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1));
    return collectionData(q);
  }

  public queryGrandSubcollection2MatchingField(collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, fieldName1: string, condition1: any, value1: string, fieldName2: string, condition2: any, value2: string): Observable<any> {
    const collectionRef = collection(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName);
    const q = query(collectionRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2));
    return collectionData(q);
  }

  public queryGrandSubcollection3MatchingField(collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, fieldName1: string, condition1: any, value1: string, fieldName2: string, condition2: any, value2: string, fieldName3: string, condition3: any, value3: string): Observable<any> {
    const docRef = collection(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName);
    const q = query(docRef, where(fieldName1, condition1, value1), where(fieldName2, condition2, value2), where(fieldName3, condition3, value3));
    return collectionData(q);
  }

  public updateGrandSubCollection(collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, documentId3: string, payload: any): Promise<void> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName, documentId3);
    return setDoc(docRef, { ...payload }, { merge: true });
  }

  public deleteGrandSubCollection(collectionName: string, subCollectionName: string, grandSubCollectionName: string, documentId: string, documentId2: string, documentId3: string): Promise<void> {
    const docRef = doc(this.db, collectionName, documentId, subCollectionName, documentId2, grandSubCollectionName, documentId3);
    return deleteDoc(docRef);
  }

  public getNewId(): string {
    return doc(collection(this.db, 'id')).id;
  }

}
