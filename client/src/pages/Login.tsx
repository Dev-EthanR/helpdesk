import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authClient } from '../lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type FormValues = z.infer<typeof schema>

export default function Login() {
  const navigate = useNavigate()
  const { data: session, isPending: sessionPending } = authClient.useSession()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onTouched' })

  useEffect(() => {
    if (!sessionPending && session) navigate('/')
  }, [session, sessionPending, navigate])

  const onSubmit = async (values: FormValues) => {
    await authClient.signIn.email(values, {
      onError: (ctx) =>
        setError('root', { message: ctx.error.message }),
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      {/* Decorative corner marks */}
      <div className="absolute top-8 left-8 h-6 w-6 border-t-2 border-l-2 border-primary/30" />
      <div className="absolute top-8 right-8 h-6 w-6 border-t-2 border-r-2 border-primary/30" />
      <div className="absolute bottom-8 left-8 h-6 w-6 border-b-2 border-l-2 border-primary/30" />
      <div className="absolute bottom-8 right-8 h-6 w-6 border-b-2 border-r-2 border-primary/30" />

      <div className="w-full max-w-sm px-4">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 border border-primary/25 mb-4">
            <span className="text-primary text-sm font-bold font-mono tracking-wider">HD</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Helpdesk</h1>
          <p className="text-sm text-muted-foreground mt-1">Support Console — Sign in to continue</p>
        </div>

        {/* Form card */}
        <div className="rounded-xl border border-white/10 bg-card p-6 shadow-2xl">
          {/* Amber top accent line */}
          <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent -translate-y-px" />

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            {errors.root && (
              <p className="text-xs text-destructive">{errors.root.message}</p>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full mt-2">
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
