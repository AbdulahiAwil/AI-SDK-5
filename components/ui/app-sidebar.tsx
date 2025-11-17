import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavUser } from "./nav-user"
import { getConversations } from "@/lib/chat";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Bot, Plus } from "lucide-react";
import { Button } from "./button";
import Link from "next/link";

export async function AppSidebar() {

      const session = await auth.api.getSession({ headers: await headers() });

  console.log(session);

  if (!session?.user) {
    redirect("/login");
  }

  const conversations = await getConversations(session.user.id);


    
  return (
      <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5">
              <a href="#">
                <Bot className="!size-5 text-foreground" />
                <span className="text-2xl text-rose-500 font-semibold">
                  Chat App
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup />
        <SidebarMenuButton asChild>
          <Button className="bg-rose-400 hover:bg-rose-500" asChild>
            <Link href="/chat">
              <Plus />
              New Chat
            </Link>
          </Button>
        </SidebarMenuButton>
        <SidebarGroupLabel>Messages</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {conversations.map((conv) => (
              <SidebarMenuItem key={conv.id}>
                <SidebarMenuButton asChild>
                  <Link
                    href={`/chat/${conv.id}`}
                    className="text-muted-foreground text-lg">
                    <span>{conv.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}