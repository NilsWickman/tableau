<script setup lang="ts">
import { Database, Home, Settings, FileText, LogOut, Ellipsis, Sun, Moon } from 'lucide-vue-next'

const colorMode = useColorMode()

function toggleTheme() {
  colorMode.preference = colorMode.preference === 'dark' ? 'light' : 'dark'
}

const navItems = [
  { title: 'Home', url: '/', icon: Home },
  { title: 'Datasets', url: '/datasets', icon: Database },
  { title: 'Reports', url: '/reports', icon: FileText },
  { title: 'Settings', url: '/settings', icon: Settings },
]

// Mock user data - replace with actual auth when enabled
const user = {
  name: 'John Doe',
  email: 'john@example.com',
  avatar: '',
}

function handleLogout() {
  // TODO: Implement logout when auth is enabled
  console.log('Logout clicked')
}
</script>

<template>
  <SidebarProvider :style="{ '--sidebar-width': '200px' }">
    <Sidebar collapsible="icon">
      <SidebarHeader class="p-4 flex items-center justify-center">
        <h1 class="text-2xl font-bold tracking-tight group-data-[collapsible=icon]:hidden">
          726G32
        </h1>
        <span class="text-2xl font-bold group-data-[collapsible=icon]:block hidden">7</span>
      </SidebarHeader>

      <Separator class="my-2" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="item in navItems" :key="item.title">
                <SidebarMenuButton as-child :tooltip="item.title">
                  <NuxtLink :to="item.url" class="flex items-center justify-center group-data-[collapsible=icon]:justify-center">
                    <component :is="item.icon" class="size-4" />
                    <span>{{ item.title }}</span>
                  </NuxtLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <Separator class="my-2" />

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton as="button" @click="toggleTheme">
              <Sun v-if="colorMode.preference === 'dark'" class="size-4" />
              <Moon v-else class="size-4" />
              <span>{{ colorMode.preference === 'dark' ? 'Light mode' : 'Dark mode' }}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <SidebarMenuButton
                  class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <div class="flex-1 text-left text-sm">
                    <span class="truncate font-semibold">{{ user.name }}</span>
                  </div>
                  <Ellipsis class="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="top"
                align="start"
                :side-offset="4"
              >
                <DropdownMenuLabel class="p-0 font-normal">
                  <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <span class="truncate font-semibold">{{ user.name }}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem @click="handleLogout">
                  <LogOut class="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>

    <SidebarInset>
      <header class="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:hidden">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />
        <span class="font-semibold">726G32</span>
      </header>
      <div class="flex-1">
        <slot />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
