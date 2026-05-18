import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Picture {
    id: bigint;
    filename: string;
    objectId: ExternalBlob;
    uploader: UserId;
    uploadedAt: Timestamp;
}
export type UserId = Principal;
export type Timestamp = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPicture(objectId: ExternalBlob, filename: string): Promise<Picture>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deletePicture(id: bigint): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    isCallerAdmin(): Promise<boolean>;
    listPictures(): Promise<Array<Picture>>;
}
