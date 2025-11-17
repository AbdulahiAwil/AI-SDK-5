"use client";

import { signOut, useSession } from '@/lib/auth-clients';
import { redirect } from 'next/navigation';

import React from 'react'

const DashboardClient = () => {

    const { data: session, isPending } = useSession();

    if(isPending) return <div>Loading...</div>
    if(!session) {
        redirect('/signin')
    }
  return (
    <div> 
        <h1>Dashboard Client</h1>
        {session?.user.name} {isPending ? "Loading..." : "Loaded"}
        
        <button onClick={()=> signOut()} className='p-2 bg-amber-600 text-white'>Sign Out</button>
        
    </div>
  )
}

export default DashboardClient