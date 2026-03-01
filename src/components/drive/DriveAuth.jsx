import { useGoogleLogin } from '@react-oauth/google'
import { useProjectStore } from '../../store/projectStore'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function GoogleLoginButton({ large, onSuccess }) {
  const login = useGoogleLogin({
    onSuccess,
    scope: 'https://www.googleapis.com/auth/drive.file',
    onError: (err) => console.error('Login failed:', err),
  })

  if (large) {
    return (
      <button
        onClick={() => login()}
        className="btn-primary text-base px-8 py-3 flex items-center gap-3"
      >
        <GoogleIcon size={20} />
        Sign in with Google
      </button>
    )
  }

  return (
    <button
      onClick={() => login()}
      className="btn-ghost text-xs flex items-center gap-1.5"
    >
      <GoogleIcon size={14} />
      Sign in
    </button>
  )
}

function GoogleIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

function NoAuthPlaceholder({ large }) {
  if (large) {
    return (
      <div className="text-center">
        <button disabled className="btn-primary text-base px-8 py-3 flex items-center gap-3 opacity-50 cursor-not-allowed">
          <GoogleIcon size={20} />
          Sign in with Google
        </button>
        <p className="text-xs text-warning mt-2">Set VITE_GOOGLE_CLIENT_ID in .env to enable</p>
      </div>
    )
  }

  return (
    <span className="text-xs text-white/30">No auth configured</span>
  )
}

export default function DriveAuth({ large = false }) {
  const { user, setUser, logout } = useProjectStore()

  const handleSuccess = async (tokenResponse) => {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
      })
      const profile = await res.json()
      setUser(
        { name: profile.name, email: profile.email, picture: profile.picture },
        tokenResponse.access_token
      )
    } catch (err) {
      console.error('Failed to fetch user profile:', err)
    }
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        {user.picture ? (
          <img
            src={user.picture}
            alt={user.name}
            className="w-7 h-7 rounded-full"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-xs font-bold">
            {user.name?.charAt(0) || 'U'}
          </div>
        )}
        <span className="text-xs text-white/50 hidden lg:inline">{user.name}</span>
        <button onClick={logout} className="text-xs text-white/30 hover:text-white/60 ml-1">
          Sign out
        </button>
      </div>
    )
  }

  // Don't call useGoogleLogin if no client ID is configured
  if (!GOOGLE_CLIENT_ID) {
    return <NoAuthPlaceholder large={large} />
  }

  return <GoogleLoginButton large={large} onSuccess={handleSuccess} />
}
