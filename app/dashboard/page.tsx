"use server";
import { getUserInfo } from '@/server/user';
import { redirect } from 'next/navigation';
import React from 'react'
import Logout from '../../components/logout';

const Page = async () => {

    const user = await getUserInfo();

    if(!user){
        redirect('/signin');
    }
  return (
    <div>Dashboard {user?.user.name}
    <Logout />
    </div>
    
  )
}

export default Page