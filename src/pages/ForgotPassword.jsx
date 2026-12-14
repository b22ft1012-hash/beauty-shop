import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import AuthCard from '../components/AuthCard'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    // Имэйлээр ирэх холбоос /reset-password хуудас руу буцаана
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
    setLoading(false)
    if (error) return setError(error.message)
    setSent(true)
  }

  return (
    <AuthCard title="Нууц үг сэргээх" subtitle="Бүртгэлтэй имэйлээ оруулбал сэргээх холбоос илгээнэ."
      footer={<Link to="/login" className="font-semibold text-gold">Нэвтрэх хуудас руу буцах</Link>}>
      {sent ? (
        <p className="alert-ok">{email} хаяг руу нууц үг сэргээх холбоос илгээлээ. Имэйлээ шалгана уу.</p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div><label className="label" htmlFor="email">Имэйл</label><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {error && <p className="alert-error">{error}</p>}
          <button className="btn-primary mt-2 w-full py-4" disabled={loading}>{loading ? 'Илгээж байна...' : 'Холбоос илгээх'}</button>
        </form>
      )}
    </AuthCard>
  )
}
