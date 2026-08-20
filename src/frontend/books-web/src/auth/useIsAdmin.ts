import { useQuery } from '@tanstack/react-query'
import { useAuth } from 'react-oidc-context'
import { getMe } from '../api/getMe'

export function useIsAdmin(): boolean {
  const auth = useAuth()
  const { data } = useQuery({
    queryKey: ['me', auth.user?.access_token],
    queryFn: getMe,
    enabled: auth.isAuthenticated,
  })
  return data?.isAdmin ?? false
}
