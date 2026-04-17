"use client";

import React from "react";
import { Bell, Search, Globe } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { PORTALS } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header() {
  const { user } = useAuth();

  if (!user) return null;

  const portal = PORTALS[user.role];

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-4 lg:px-6">
      {/* Logo / titre */}
      <div className="flex items-center gap-2 font-semibold">
        {portal.label}
      </div>

      {/* Recherche */}
      <div className="hidden md:flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            className="pl-10 bg-gray-50 border-gray-200"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Langue */}
        <Button variant="ghost" size="icon">
          <Globe className="h-4 w-4" />
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
        </Button>
      </div>
    </header>
  );
}
