'use client'

import { signIn } from "@/lib/auth-clients";
import { signin } from "@/server/user";
import { redirect } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

const page = () => {
   const [error, setError] = useState('');
   const [success, setSuccess] = useState('');
      const { register, handleSubmit } = useForm();
  
      const onSubmit = async (data: any) => {
          signin(data.email, data.password).then((user) => {
              setSuccess('User signed in successfully!');
              redirect('/chat');
      })     .catch((error) => {
              setError(error.message);
      })
      };
  return (
    <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-4xl font-bold mb-8">Sign In</h1>
        <form onSubmit={handleSubmit(onSubmit)}  className="bg-white p-8 rounded-lg w-96 shadow-2xl space-y-4">
            
            <input className="w-full border border-gray-300 rounded-md p-2" placeholder="Enter Your Email" type="email" {...register('email', {required: true})}/>
            <input className="w-full border border-gray-300 rounded-md p-2" placeholder="Enter Your Password" type="password" {...register('password', {minLength:2, required:true})} />

            <button className="w-full bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 transition"> Sign in</button>

            <button className="w-full bg-blue-500 text-white rounded-md p-2 hover:bg-blue-600 transition" onClick={()=> signIn.social({provider: 'google'})}> Sign in with Google</button>

            {success && <p className="text-green-500 bg-green-200 w-full p-2 rounded-md mt-2">{success}</p>}
            {error && <p className="text-red-500 bg-red-200 w-full p-2 rounded-md mt-2">{error}</p>}
        </form>
        
    </div>
    
    
  )
}

export default page