import { useState } from 'react'
import { useAuthenticationStatus } from '@nhost/react'
import { AuthForm } from './AuthForm'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

export function ProtectedRoute({ children }) {
  const { isLoading, isAuthenticated } = useAuthenticationStatus()
  const [demoMode, setDemoMode] = useState(false)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated && !demoMode) {
    return (
      <div>
        <div className="absolute top-4 right-4 z-10">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDemoMode(true)}
            className="bg-white"
          >
            Demo Mode
          </Button>
        </div>
        <AuthForm />
      </div>
    )
  }

  return children
}

