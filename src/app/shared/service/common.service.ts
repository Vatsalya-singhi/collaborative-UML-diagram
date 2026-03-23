import { Injectable, NgZone } from '@angular/core';
import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { Observable, Subscriber } from 'rxjs';
import { UMLDiagram, UMLElement, UMLRelationship } from '../model/common.model';

@Injectable({
  providedIn: 'root'
})
export class CommonService {

  public MASTER_KEY = "MASTER_KEY";

  public provider: WebrtcProvider = null as any;
  public ydoc: Y.Doc = new Y.Doc();

  // NEW: Proper CRDT structures for granular sync
  public yElements: Y.Map<Y.Map<any>> = this.ydoc.getMap('elements');
  public yRelationships: Y.Array<Y.Map<any>> = this.ydoc.getArray('relationships');
  public yDiagramMeta: Y.Map<any> = this.ydoc.getMap('diagram-meta');

  // OLD: Keep for backward compatibility
  public yMap: Y.Map<string> = this.ydoc.getMap<string>();

  public versionList: any[] = [];
  public selectedList: UMLElement[] = [];
  public pasteContent: UMLElement[] = [];

  private _yMapObserver?: (ymapEvent: Y.YMapEvent<string>, transaction: Y.Transaction) => void;
  private _autoSyncEnabled = true; // Controls automatic bidirectional sync
  private _isInternalUpdate = false; // Prevents sync loops

  constructor(private ngZone: NgZone) {
    // Auto-sync: When new CRDT data changes, update old format
    this.setupAutoSync();
  }

  public setProvider(roomName: string, password: string) {
    this.provider = new WebrtcProvider(roomName, this.ydoc, {
      password: password,
      signaling: ['ws://localhost:4444'],
      filterBcConns: true,
    });
    this.provider.connect();
    console.log("provider=> ", this.provider);
  }

  // ========== BACKWARD COMPATIBLE METHOD (Your components use this) ==========

  public setMap(content: UMLDiagram): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        this._isInternalUpdate = true; // Prevent sync loop

        this.ydoc.transact(() => {
          // OLD format: Still set the JSON string
          this.yMap.set(this.MASTER_KEY, JSON.stringify(content));

          // NEW format: Also sync to CRDT structures
          this.syncToNewFormat(content);

          resolve(this.MASTER_KEY);
        });

        setTimeout(() => {
          this._isInternalUpdate = false;
        }, 100);
      } catch (err) {
        this._isInternalUpdate = false;
        reject(err);
      }
    });
  }

  // ========== INTERNAL: Sync old JSON to new CRDT format ==========

  private syncToNewFormat(diagram: UMLDiagram): void {
    if (!this._autoSyncEnabled) return;

    // Sync diagram metadata
    this.yDiagramMeta.set('name', diagram.name);
    this.yDiagramMeta.set('type', diagram.type);
    if (diagram.layout) {
      this.yDiagramMeta.set('layout', diagram.layout);
    }

    // Sync elements
    const currentElementIds = new Set(this.yElements.keys());
    const newElementIds = new Set<string>();

    diagram.elements?.forEach(element => {
      newElementIds.add(element.id);

      let yElement = this.yElements.get(element.id);
      if (!yElement) {
        // Create new element
        yElement = new Y.Map<any>();
        this.yElements.set(element.id, yElement);
      }

      // Update all properties
      this.updateYMapFromObject(yElement, element);
    });

    // Remove deleted elements
    currentElementIds.forEach(id => {
      if (!newElementIds.has(id)) {
        this.yElements.delete(id);
      }
    });

    // Sync relationships
    this.yRelationships.delete(0, this.yRelationships.length);
    diagram.relationships?.forEach(rel => {
      const yRel = new Y.Map<any>();
      this.updateYMapFromObject(yRel, rel);
      this.yRelationships.push([yRel]);
    });
  }

  // Helper: Update Y.Map from any object
  private updateYMapFromObject(yMap: Y.Map<any>, obj: any): void {
    Object.entries(obj).forEach(([key, value]) => {
      // Skip methods and internal Angular properties
      if (typeof value === 'function' || key.startsWith('_')) return;

      const currentValue = yMap.get(key);

      // Only update if value changed (prevents unnecessary sync events)
      if (JSON.stringify(currentValue) !== JSON.stringify(value)) {
        yMap.set(key, value);
      }
    });
  }

  // ========== INTERNAL: Auto-sync new CRDT to old JSON format ==========

  private setupAutoSync(): void {
    // When elements change, update the old JSON format
    this.yElements.observe(() => {
      if (!this._isInternalUpdate && this._autoSyncEnabled) {
        this.syncToOldFormat();
      }
    });

    // When relationships change, update the old JSON format
    this.yRelationships.observe(() => {
      if (!this._isInternalUpdate && this._autoSyncEnabled) {
        this.syncToOldFormat();
      }
    });

    // When metadata changes, update the old JSON format
    this.yDiagramMeta.observe(() => {
      if (!this._isInternalUpdate && this._autoSyncEnabled) {
        this.syncToOldFormat();
      }
    });
  }

  private syncToOldFormat(): void {
    try {
      this._isInternalUpdate = true;

      const diagram = this.getDiagramFromNewFormat();
      this.yMap.set(this.MASTER_KEY, JSON.stringify(diagram));

      setTimeout(() => {
        this._isInternalUpdate = false;
      }, 100);
    } catch (err) {
      console.error('Error syncing to old format:', err);
      this._isInternalUpdate = false;
    }
  }

  private getDiagramFromNewFormat(): any {
    // Build elements array
    const elements: any[] = [];
    this.yElements.forEach((yElement, id) => {
      const element: any = {};
      yElement.forEach((value, key) => {
        element[key] = value;
      });
      elements.push(element);
    });

    // Build relationships array
    const relationships: any[] = [];
    this.yRelationships.forEach(yRel => {
      const rel: any = {};
      yRel.forEach((value, key) => {
        rel[key] = value;
      });
      relationships.push(rel);
    });

    // Build diagram object
    return {
      name: this.yDiagramMeta.get('name') || 'Collaborative UML Editor Demo',
      type: this.yDiagramMeta.get('type') || 'Class Diagram',
      elements: elements,
      relationships: relationships,
      layout: this.yDiagramMeta.get('layout') || {},
    };
  }

  // ========== BACKWARD COMPATIBLE OBSERVER (Your components use this) ==========

  public observeChanges(): Observable<{ changes: any; data: UMLDiagram; }> {
    return new Observable((observer: Subscriber<{ changes: any, data: any }>) => {
      this._yMapObserver = (ymapEvent: Y.YMapEvent<string>, transaction: Y.Transaction) => {
        if (ymapEvent.target === this.yMap) {
          try {
            const jsonObject = this.yMap.toJSON();
            const UMLObject = jsonObject[this.MASTER_KEY];
            if (!UMLObject) {
              return;
            }

            let parsed: any;
            try {
              parsed = JSON.parse(UMLObject);
            } catch (err) {
              console.error('Failed to parse MASTER_KEY value from yMap', err);
              return;
            }

            // ✅ Wrap in NgZone for Angular change detection
            this.ngZone.run(() => {
              const data = new UMLDiagram(parsed);
              const dataObject = {
                changes: ymapEvent.changes,
                data: data,
              };
              observer.next(dataObject);
            });

            // Version tracking
            try {
              ymapEvent.changes.keys.forEach((change, key) => {
                let newValue = this.yMap.get(key);
                this.versionList.push(newValue);
              });
            } catch (err) {
              // ignore version push errors
            }
          } catch (err) {
            console.error('observeChanges handler error', err);
          }
        }
      };

      this.yMap.observe(this._yMapObserver);

      return () => {
        try {
          if (this._yMapObserver) {
            this.yMap.unobserve(this._yMapObserver);
            this._yMapObserver = undefined;
          }
        } catch (err) {
          console.error('Error unregistering yMap observer', err);
        }
      };
    });
  }

  // ========== NEW GRANULAR METHODS (Optional - for future optimization) ==========

  /**
   * Update only specific element properties (granular sync)
   * This is much more efficient than setMap() for small changes
   */
  public updateElement(elementId: string, updates: Partial<UMLElement>): void {
    const yElement = this.yElements.get(elementId);
    if (yElement) {
      this.ydoc.transact(() => {
        Object.entries(updates).forEach(([key, value]) => {
          if (typeof value !== 'function') {
            yElement.set(key, value);
          }
        });
      });
    }
  }

  /**
   * Update element position only (very common operation)
   * Call this when dragging elements instead of setMap()
   */
  public updateElementPosition(elementId: string, x: number, y: number): void {
    const yElement = this.yElements.get(elementId);
    if (yElement) {
      this.ydoc.transact(() => {
        yElement.set('x', x);
        yElement.set('y', y);
      });
    }
  }

  /**
   * Add a single element (more efficient than rebuilding entire diagram)
   */
  public addElement(element: UMLElement): void {
    const yElement = new Y.Map<any>();
    this.updateYMapFromObject(yElement, element);
    this.yElements.set(element.id, yElement);
  }

  /**
   * Delete a single element
   */
  public deleteElement(elementId: string): void {
    this.yElements.delete(elementId);

    // Also remove relationships connected to this element
    const relationships = this.yRelationships.toArray();
    for (let i = relationships.length - 1; i >= 0; i--) {
      const rel = relationships[i];
      if (rel.get('sourceElement') === elementId || rel.get('targetElement') === elementId) {
        this.yRelationships.delete(i, 1);
      }
    }
  }

  /**
   * Add a relationship
   */
  public addRelationship(relationship: UMLRelationship): void {
    const yRel = new Y.Map<any>();
    this.updateYMapFromObject(yRel, relationship);
    this.yRelationships.push([yRel]);
  }

  /**
   * Delete a relationship
   */
  public deleteRelationship(relationshipId: string): void {
    const relationships = this.yRelationships.toArray();
    const index = relationships.findIndex(r => r.get('id') === relationshipId);
    if (index !== -1) {
      this.yRelationships.delete(index, 1);
    }
  }

  /**
   * Get current diagram state (useful for debugging)
   */
  public getCurrentDiagram(): UMLDiagram {
    const data = this.getDiagramFromNewFormat();
    return new UMLDiagram(data);
  }

  // ========== CLEANUP METHODS ==========

  public removeEventListener() {
    try {
      if (this._yMapObserver) {
        this.yMap.unobserve(this._yMapObserver);
        this._yMapObserver = undefined;
      }
    } catch (err) {
      console.error('removeEventListener error', err);
    }
  }

  public disconnectProvider() {
    try {
      this.provider?.destroy();
      this.provider = null as any;
    } catch (err) {
      console.error(err);
    }
  }

  /**
   * Enable/disable auto-sync (for debugging)
   */
  public setAutoSync(enabled: boolean): void {
    this._autoSyncEnabled = enabled;
  }
}
