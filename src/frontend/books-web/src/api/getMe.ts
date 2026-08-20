import { apiGet } from './client'

export interface MeResponse {
  isAdmin: boolean
}

export function getMe(): Promise<MeResponse> {
  return apiGet<MeResponse>('/me')
}
