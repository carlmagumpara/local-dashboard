import { useId, useMemo, useState } from 'react'
import { Music } from 'lucide-react'
import { SpotifyBanner, createSpotifyApi } from 'spotify-now-playing-banner'
import 'spotify-now-playing-banner/styles.css'

import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Label } from '../ui/Label'

const POLL_INTERVAL_MS = 3000

function readCredentials(settings) {
  return {
    clientId: (settings.clientId || '').trim(),
    clientSecret: (settings.clientSecret || '').trim(),
    refreshToken: (settings.refreshToken || '').trim(),
  }
}

function hasAllCredentials(credentials) {
  return Boolean(credentials.clientId && credentials.clientSecret && credentials.refreshToken)
}

export function SpotifyNowPlayingWidget({ settings }) {
  const credentials = readCredentials(settings)
  const configured = hasAllCredentials(credentials)
  // Rebuild the banner (and its token cache) only when a credential actually changes.
  const credentialsKey = `${credentials.clientId}${credentials.clientSecret}${credentials.refreshToken}`

  return (
    <div className="h-full min-h-0 overflow-auto">
      {configured ? (
        <SpotifyBanner
          key={credentialsKey}
          credentials={credentials}
          pollIntervalMs={POLL_INTERVAL_MS}
        />
      ) : (
        <div className="flex h-full min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 p-4 text-center dark:border-white/15">
          <Music className="h-5 w-5 text-neutral-400 dark:text-neutral-500" aria-hidden="true" />
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Connect Spotify</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Open <strong>Configure</strong> and enter your Spotify Client ID, Client Secret, and Refresh Token.
          </p>
        </div>
      )}
    </div>
  )
}

export function SpotifyNowPlayingSettings({ settings, onSettingsChange }) {
  const id = useId()
  const [testState, setTestState] = useState({ status: 'idle', message: '' })

  const credentials = useMemo(() => readCredentials(settings), [settings])
  const configured = hasAllCredentials(credentials)

  async function testConnection() {
    if (!configured) {
      setTestState({ status: 'error', message: 'Fill in all three fields first.' })
      return
    }
    setTestState({ status: 'testing', message: '' })
    try {
      const status = await createSpotifyApi(credentials).getStatus()
      setTestState({
        status: 'ok',
        message: status
          ? `Connected. ${status.playing ? 'Now playing' : 'Last played'}: ${status.track} — ${status.artist}`
          : 'Connected, but no track data is available yet.',
      })
    } catch (error) {
      setTestState({
        status: 'error',
        message: error instanceof Error ? error.message : 'Connection failed.',
      })
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor={`${id}-client-id`}>Spotify Client ID</Label>
        <Input
          id={`${id}-client-id`}
          value={settings.clientId || ''}
          onChange={(e) => onSettingsChange({ clientId: e.target.value })}
          placeholder="e.g. 4f2c9d8e1a7b4c3d9e0f1a2b3c4d5e6f"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div>
        <Label htmlFor={`${id}-client-secret`}>Spotify Client Secret</Label>
        <Input
          id={`${id}-client-secret`}
          type="password"
          value={settings.clientSecret || ''}
          onChange={(e) => onSettingsChange({ clientSecret: e.target.value })}
          placeholder="Client secret from your Spotify app"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div>
        <Label htmlFor={`${id}-refresh-token`}>Spotify Refresh Token</Label>
        <Input
          id={`${id}-refresh-token`}
          type="password"
          value={settings.refreshToken || ''}
          onChange={(e) => onSettingsChange({ refreshToken: e.target.value })}
          placeholder="OAuth refresh token"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={testConnection} disabled={testState.status === 'testing'}>
          {testState.status === 'testing' ? 'Testing…' : 'Test connection'}
        </Button>
        {testState.status !== 'idle' && testState.message ? (
          <p
            role="status"
            className={`text-xs ${testState.status === 'error' ? 'text-red-600 dark:text-red-400' : 'text-neutral-500 dark:text-neutral-400'}`}
          >
            {testState.message}
          </p>
        ) : null}
      </div>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        Create an app at developer.spotify.com, then authorize a refresh token with the scopes{' '}
        <code>user-read-currently-playing</code>, <code>user-read-playback-state</code>, and{' '}
        <code>user-read-recently-played</code>.
      </p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        Credentials are saved in plain text in this browser&apos;s LocalStorage and sent directly to Spotify — there is no
        backend. Never enter credentials on a shared device or include them in exported backups.
      </p>
    </div>
  )
}

export default SpotifyNowPlayingWidget
