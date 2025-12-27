"use client";

import React from 'react';
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Menu, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from '@/components/ThemeToggle';


const navItems = [
  { id: 1, name: "Unidad 1", theme: "Taylor" },
  { id: 2, name: "Unidad 2", theme: "Regla Falsa" },
  { id: 3, name: "Unidad 3", theme: "Newton-Cotes" },
  { id: 4, name: "Unidad 4", theme: "Método de Euler" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);

  const NavLinks = () => (
    <>
      {navItems.map((item) => (
        <DropdownMenu key={item.id}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="text-sm font-semibold text-primary hover:bg-accent/20">
              {item.name} <ChevronDown className="ml-1 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild>
              <Link href={`/unidad/${item.id}`}>Tema 1: {item.theme}</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="font-bold text-lg text-primary">EFPEM</span>
          </Link>
        </div>

        <nav className="hidden md:flex flex-1 items-center space-x-1">
          <NavLinks />
        </nav>
        
        <div className="flex flex-1 items-center justify-end space-x-2">
            <ThemeToggle />
            <div className="md:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                    </SheetTrigger>
                    <SheetContent side="right">
                    <Link href="/" className="mr-6 flex items-center space-x-2 mb-6" onClick={() => setOpen(false)}>
                        <span className="font-bold text-lg text-primary">EFPEM</span>
                    </Link>
                    <nav className="flex flex-col space-y-4">
                        {navItems.map((item) => (
                        <Link key={item.id} href={`/unidad/${item.id}`} className="font-semibold text-lg hover:text-primary" onClick={() => setOpen(false)}>
                            {item.name}
                        </Link>
                        ))}
                    </nav>
                    </SheetContent>
                </Sheet>
            </div>
        </div>

      </div>
    </header>
  );
}
