"use client"
import { signOut } from '@/lib/auth-clients'
import { redirect } from 'next/navigation'
import React from 'react'

const Logout = () => {

  return (
    <div>
        <button onClick={()=> signOut()}>Log Out</button>
    </div>
  )
}

export default Logout