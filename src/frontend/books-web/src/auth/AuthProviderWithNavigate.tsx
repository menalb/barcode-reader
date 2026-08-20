import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthProvider } from 'react-oidc-context'
import { oidcConfig } from './oidcConfig'

export function AuthProviderWithNavigate({ children }: { children: ReactNode }) {
  const navigate = useNavigate()

  return (
    <AuthProvider {...oidcConfig} onSigninCallback={() => navigate('/', { replace: true })}>
      {children}
    </AuthProvider>
  )
}
