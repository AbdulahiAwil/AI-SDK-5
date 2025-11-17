import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import Chat from '../../../components/chat';
import { getUserConversationById, loadChat } from '@/lib/chat';
import { getUserInfo } from '@/server/user';
import { redirect } from 'next/navigation';
import React from 'react'
import { AppSidebar } from '@/components/ui/app-sidebar';

interface PageProps {
    params: Promise<{ id: string }>
}

const ChatPage  =  async ({params}: PageProps) => {
    const { id } = await params;
    const user = await getUserInfo();
    if(!user) {
        redirect('/signin');
    }

    // Validate the cosnversation id

    const conversation = await getUserConversationById(id, user.user.id);

    if(!conversation) {
        redirect('/chat');
    }

    const initialMessages = await loadChat(id);

  return (
   <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset>
        {/* <SiteHeader /> */}
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              
              <Chat initialMessages={initialMessages} conversationId={id} />
          </div>
        </div>
      </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default ChatPage 

 