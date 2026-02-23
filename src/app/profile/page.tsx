'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { BottomNav } from '@/components/BottomNav'

export default function ProfilePage() {
  const router = useRouter()
  const { user, loading: authLoading, updateProfile, logout } = useAuth()
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login')
    }
    if (user) {
      setDisplayName(user.displayName || '')
      setAge(user.age?.toString() || '')
      setGender(user.gender || '')
      setBio(user.bio || '')
    }
  }, [user, authLoading, router])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile({
        displayName: displayName || undefined,
        age: age ? Number(age) : undefined,
        gender: gender || undefined,
        bio: bio || undefined,
      })
      setEditing(false)
    } catch {
      // handle error silently
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.replace('/login')
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <header className="p-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Profile</h1>
        {!editing && (
          <button onClick={() => setEditing(true)} className="text-pink-400 text-sm font-medium">
            Edit
          </button>
        )}
      </header>

      <div className="flex-1 px-4 max-w-lg mx-auto w-full space-y-6">
        {/* Avatar */}
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-3xl font-bold">
            {(user.displayName || user.username).charAt(0).toUpperCase()}
          </div>
          <h2 className="text-xl font-bold mt-3">{user.displayName || user.username}</h2>
          <p className="text-white/50 text-sm">@{user.username}</p>
        </div>

        {editing ? (
          <div className="space-y-4">
            <Input label="Display Name" value={displayName} onChange={e => setDisplayName(e.target.value)} />
            <Input label="Age" type="number" value={age} onChange={e => setAge(e.target.value)} />
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Gender</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-pink-500/50"
              >
                <option value="" className="bg-gray-900">Prefer not to say</option>
                <option value="male" className="bg-gray-900">Male</option>
                <option value="female" className="bg-gray-900">Female</option>
                <option value="non-binary" className="bg-gray-900">Non-binary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setEditing(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving} className="flex-1">
                Save
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-2xl space-y-3">
              <div>
                <span className="text-xs text-white/40">Email</span>
                <p className="text-sm">{user.email}</p>
              </div>
              {user.age && (
                <div>
                  <span className="text-xs text-white/40">Age</span>
                  <p className="text-sm">{user.age}</p>
                </div>
              )}
              {user.gender && (
                <div>
                  <span className="text-xs text-white/40">Gender</span>
                  <p className="text-sm capitalize">{user.gender}</p>
                </div>
              )}
              {user.bio && (
                <div>
                  <span className="text-xs text-white/40">Bio</span>
                  <p className="text-sm">{user.bio}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <Button variant="ghost" onClick={handleLogout} className="w-full text-red-400 hover:text-red-300">
          Log Out
        </Button>
      </div>

      <BottomNav active="profile" />
    </div>
  )
}
