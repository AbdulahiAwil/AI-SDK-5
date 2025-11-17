'use server'
import { auth } from "@/lib/auth";
import { headers } from "next/headers";


export async function signup(name: string, email: string, password: string) {

    const user = await auth.api.signUpEmail({
        body: {
            name,
            email,
            password,
        }
    })
    return user;
}

// Signin function

export async function signin(email: string, password: string) {
    const user = await auth.api.signInEmail({
        body: {
            email,
            password,
        }
    })
    return user;
}

// Get user info

export async function getUserInfo() {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    return session;

}