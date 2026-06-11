import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { AuthProvider, useAuth } from '@/features/auth/context'
import { NotFoundScreen, RouteErrorScreen } from '@/components/layout/ErrorScreens'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { queryClient } from '@/lib/queryClient'
import { routeTree } from './routeTree.gen'
import './index.css'

const router = createRouter({
  routeTree,
  context: { auth: { user: null, isLoading: true }, queryClient },
  defaultPreload: 'intent',
  defaultErrorComponent: RouteErrorScreen,
  defaultNotFoundComponent: NotFoundScreen,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function App() {
  const auth = useAuth()

  // Route guards read auth from router context; re-evaluate them on auth changes
  useEffect(() => {
    if (!auth.isLoading) void router.invalidate()
  }, [auth.user, auth.isLoading])

  if (auth.isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="font-heading text-lg text-muted-foreground">next-stage-ai</div>
      </div>
    )
  }

  return <RouterProvider router={router} context={{ auth, queryClient }} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
