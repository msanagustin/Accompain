import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import * as CordovaSQLiteDriver from 'localforage-cordovasqlitedriver';
import { BehaviorSubject, of } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class StorageService {

  private _storage: Storage | null = null;

    constructor(private storage: Storage) {
      //this.init(); //No es del todo correcto (aunque suele funcionar)
     }

    async init(){
      if (this._storage) { return; }
      await this.storage.defineDriver(CordovaSQLiteDriver);
      const storage = await this.storage.create();
      this._storage = storage;
    }

    // Espera a que la base de datos esté abierta (la abre app.component al arrancar)
    private async listo(): Promise<void> {
      for (let i = 0; i < 100 && !this._storage; i++) {
        await new Promise(r => setTimeout(r, 50));
      }
    }

    async setString(key: string, value: string) {
      await this._storage?.set(key, value);
    }

    async getString(key: string): Promise<any> {
      await this.listo();
      return this._storage.get(key);
    }

    async setObject(key: string, value: any) {
      await this._storage?.set(key, JSON.stringify(value));
    }

    async getObject(key: string): Promise<any> {
        await this.listo();
        return this._storage.get(key);
      //  return JSON.parse(ret);
    }

    async removeItem(key: string) {
        await this._storage.remove(key) || [];
    }

    async keys(): Promise<string[]> {
        return this._storage ? this._storage.keys() : [];
    }

    async clear() {
        await this._storage.clear();
    }
}