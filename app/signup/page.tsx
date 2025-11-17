'use client'

import { signup } from "@/server/user";
import { redirect } from "next/navigation";
import { useState } from "react"
import { useForm } from "react-hook-form";

const Page = () => {
  const [error, setError] = useState('');
    const { register, handleSubmit } = useForm();

    const onSubmit = async (data: any) => {
        signup(data.name, data.email, data.password).then((user) => {
            alert('User created successfully!');
            redirect('/signin');
            setError('');
    })     .catch((error) => {
            setError(error.message);
    })
    };


  return (
    <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-4xl font-bold mb-8">Sign Up</h1>
        <form onSubmit={handleSubmit(onSubmit)}  className="bg-white p-8 rounded-lg w-96 shadow-2xl space-y-4">
            <input className="w-full border border-gray-300 rounded-md p-2" placeholder="Enter Your Name" type="text" {...register('name', {required: true})}/>
            <input className="w-full border border-gray-300 rounded-md p-2" placeholder="Enter Your Email" type="email" {...register('email', {required: true})}/>
            <input className="w-full border border-gray-300 rounded-md p-2" placeholder="Enter Your Password" type="password" {...register('password', {minLength:2, required:true})} />
            <button className="w-full bg-blue-500 text-white rounded-md p-2 mt-4 hover:bg-blue-600 transition">Sign Up</button>
        </form>
        {error && <p className="text-red-500 mt-4">{error}</p>}
    </div>
  )

}
export default Page;

