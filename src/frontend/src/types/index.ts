import type { ExternalBlob } from "@/backend";
import type { Principal } from "@icp-sdk/core/principal";

export interface Picture {
  id: bigint;
  objectId: ExternalBlob;
  uploader: Principal;
  uploadedAt: bigint;
  filename: string;
}

export type UserId = Principal;
export type Timestamp = bigint;
