'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function ProfileSetupPage() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    if (!token) {
      router.replace('/login')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          displayName: displayName || undefined,
          age: age ? Number(age) : undefined,
          gender: gender || undefined,
          bio: bio || undefined,
        }),
      })

      if (res.ok) {
        router.push('/discover')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Set Up Your Profile</h1>
          <p className="mt-2 text-white/50">Tell us a bit about yourself</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Display Name"
            placeholder="What should characters call you?"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <Input
            label="Age"
            type="number"
            placeholder="Your age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />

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
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell the characters something about yourself..."
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Continue
          </Button>

          <button
            type="button"
            onClick={() => router.push('/discover')}
            className="w-full text-center text-white/40 hover:text-white/60 transition-colors text-sm"
          >
            Skip for now
          </button>
        </form>
      </div>
    </div>
  )
}
