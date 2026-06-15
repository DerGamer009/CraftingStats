import type {
  ProjectPlatform,
  ProjectVisibility,
} from "./schemas/project";

export interface PublicProject {
  id: string;
  slug: string;
  name: string;
  description: string;
  platform: ProjectPlatform;
  visibility: ProjectVisibility;
  createdAt: string;
}

export interface PublicProjectStats {
  totalServers: number;
  totalPlayers: number;
  updatedAt: string;
}

export interface ChartBucket {
  label: string;
  value: number;
}

export interface ChartResponse {
  title: string;
  buckets: ChartBucket[];
}

export interface ApiKeyResponse {
  id: string;
  label: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  disabledAt: string | null;
  /** Plain-text key, only returned at creation time. */
  plaintext?: string;
}

export interface UserMe {
  id: string;
  email: string;
  displayName: string | null;
}

export interface AuthResponse {
  token: string;
  user: UserMe;
}
