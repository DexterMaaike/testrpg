/** Contract of the /api/builds endpoint, as documented in the README. */

export interface Stats {
  strength: number;
  agility: number;
  wisdom: number;
  magic: number;
}

/** A built-in build (thief, knight, mage, brigadier). */
export interface Build extends Stats {
  weapon: string;
  upgradedWeapon: string;
  armor: string;
  upgradedArmor: string;
}

/** A build created through POST /api/builds. */
export interface CustomBuild extends Stats {
  name: string;
}

export type BuildsResponse = Record<string, Build | CustomBuild>;

export interface CreateBuildRequest {
  build: CustomBuild;
}

export interface CreateBuildResponse {
  build: CustomBuild;
}

export interface ErrorResponse {
  error: string;
}
