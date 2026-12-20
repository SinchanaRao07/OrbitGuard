
import {
  ref,
  push,
  set,
  get,
  update,
  remove
} from "firebase/database";

import { db } from "../firebase";

// Mission configuration structure
export type MissionConfig = {
  id?: string;
  name: string;
  satellite: string;
  orbit: string;
  riskLevel: string;
  createdAt: number;
  updatedAt?: number;
};

const missionsPath = (uid: string) =>
  `users/${uid}/missions`;

// CREATE: Save a new mission
export async function createMission(
  uid: string,
  mission: Omit<MissionConfig, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const missionsRef = ref(db, missionsPath(uid));
  const newMissionRef = push(missionsRef);

  if (!newMissionRef.key) {
    throw new Error("Could not generate mission ID.");
  }

  const missionData: MissionConfig = {
    ...mission,
    createdAt: Date.now()
  };

  await set(newMissionRef, missionData);

  return newMissionRef.key;
}

// READ: Get all missions for the logged-in user
export async function getMissions(
  uid: string
): Promise<MissionConfig[]> {
  const snapshot = await get(ref(db, missionsPath(uid)));

  if (!snapshot.exists()) {
    return [];
  }

  const data = snapshot.val() as Record<string, MissionConfig>;

  return Object.entries(data).map(([id, mission]) => ({
    ...mission,
    id
  }));
}

// UPDATE: Update an existing mission
export async function updateMission(
  uid: string,
  missionId: string,
  changes: Partial<
    Omit<MissionConfig, "id" | "createdAt" | "updatedAt">
  >
): Promise<void> {
  const missionRef = ref(
    db,
    `${missionsPath(uid)}/${missionId}`
  );

  await update(missionRef, {
    ...changes,
    updatedAt: Date.now()
  });
}

// DELETE: Delete a mission
export async function deleteMission(
  uid: string,
  missionId: string
): Promise<void> {
  const missionRef = ref(
    db,
    `${missionsPath(uid)}/${missionId}`
  );

  await remove(missionRef);
}
