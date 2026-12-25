"use client";

import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ArrowLeft2, ArrowRight2, HambergerMenu } from "iconsax-react";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Routes } from "@/lib/routes/routes";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import Link from "next/link";
import { useAuthContext } from "@/context/AuthProvider";
import { useT } from "@/lib/i18n/dictionary";
import { getAccountAvatar } from "@/lib/avatar";

export const MenuMobile = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, signOut } = useAuthContext();
  const { t } = useT();
  const [isExploreOpen, setIsExploreOpen] = React.useState(false);
  const [open, setOpen] = useState(false);

  const handleNavigateToHome = () => {
    router.push(Routes.home);
    setOpen(false);
  };

  const handleRoute = (href: string) => {
    router.push(href);
    setOpen(false);
  };

  const listExplore = [
    { label: t.mobileMenu.courses, href: Routes.courses },
    { label: t.mobileMenu.about, href: Routes.abouts },
    { label: t.mobileMenu.instructors, href: Routes.instructors },
    { label: t.mobileMenu.faq, href: Routes.faq },
    { label: t.mobileMenu.contact, href: Routes.contact },
  ];

  const listMenu = [
    {
      label: t.mobileMenu.notification,
      href: Routes.notification,
      onClick: () => handleRoute(Routes.notification),
    },
    {
      label: t.mobileMenu.explore,
      href: "",
      onClick: () => setIsExploreOpen(true),
    },
    {
      label: t.mobileMenu.dashboard,
      href: Routes.dashboard,
      onClick: () => handleRoute(Routes.dashboard),
    },
    {
      label: t.dashboard.profile,
      href: Routes.profile,
      onClick: () => handleRoute(Routes.profile),
    },
    {
      label: t.mobileMenu.myCourses,
      href: Routes.courseRegister,
      onClick: () => handleRoute(Routes.courseRegister),
    },
    {
      label: t.mobileMenu.favorites,
      href: Routes.favorite,
      onClick: () => handleRoute(Routes.favorite),
    },
    {
      label: t.dashboard.reviews,
      href: Routes.rating,
      onClick: () => handleRoute(Routes.rating),
    },
    {
      label: t.dashboard.testScores,
      href: Routes.audit,
      onClick: () => handleRoute(Routes.audit),
    },
    {
      label: t.dashboard.purchaseHistory,
      href: Routes.historyPurchases,
      onClick: () => handleRoute(Routes.historyPurchases),
    },
    {
      label: t.mobileMenu.settings,
      href: "/dashboard/settings",
      onClick: () => handleRoute("/dashboard/settings"),
    },
  ];

  const listMenuNotLogin = [
    {
      label: t.mobileMenu.courses,
      href: Routes.courses,
      onClick: () => handleRoute(Routes.courses),
    },
    {
      label: t.mobileMenu.about,
      href: Routes.abouts,
      onClick: () => handleRoute(Routes.abouts),
    },
    {
      label: t.mobileMenu.instructors,
      href: Routes.instructors,
      onClick: () => handleRoute(Routes.instructors),
    },
    {
      label: t.mobileMenu.faq,
      href: Routes.faq,
      onClick: () => handleRoute(Routes.faq),
    },
    {
      label: t.mobileMenu.contact,
      href: Routes.contact,
      onClick: () => handleRoute(Routes.contact),
    },
  ];

  const navigateToProfile = () => {
    router.push(Routes.dashboard);
    setOpen(false);
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger className="shrink-0">
        <HambergerMenu
          className="block lg:hidden"
          variant="Broken"
          size={24}
          color="#637381"
        />
      </DrawerTrigger>
      <DrawerContent className="w-[300px] bg-white justify-between">
        <DrawerTitle className="sr-only">menu</DrawerTitle>
        <div className="cursor-pointer p-4 w-full">
          <Image
            src="/images/logo.png"
            alt="AI Study Hub"
            width={204}
            height={40}
            onClick={handleNavigateToHome}
            className="h-10 w-[204px] object-contain"
          />
        </div>
        {isExploreOpen ? (
          <div className="flex-1 overflow-y-auto px-2">
            <Button
              onClick={() => setIsExploreOpen(false)}
              className="bg-[#919EAB]/8 h-[52px] px-4 gap-3 w-full justify-start rounded-[10px]"
            >
              <ArrowLeft2 size="14" color="#637381" />
              <span className="font-semibold text-sm">{t.mobileMenu.explore}</span>
            </Button>
            <div className="mt-4 flex flex-col gap-1">
              {listExplore.map((item) => (
                <Button
                  key={item.href}
                  className={clsx(
                    "bg-transparent px-3 h-11 w-full justify-start rounded-[10px] shadow-none text-sm font-medium text-secondary",
                  )}
                  onClick={() => handleRoute(item.href)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-2">
            {isAuthenticated && (
              <Button
                onClick={navigateToProfile}
                className="bg-[#919EAB]/8 h-[60px] px-2.5 gap-3 w-full justify-between items-center rounded-[10px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getAccountAvatar(user)}
                  alt="Avatar"
                  width={40}
                  height={40}
                  className="cursor-pointer rounded-full h-[40px] w-[40px] object-cover border border-slate-200"
                />
                <div className="flex flex-col flex-1 items-start min-w-0">
                  <span className="leading-[22px] text-primary-contrastText font-semibold text-sm truncate w-full text-left">
                    {user?.fullName || user?.name || t.mobileMenu.student}
                  </span>
                  <span className="text-secondary text-xs leading-[18px] truncate w-full text-left">
                    {user?.email || ""}
                  </span>
                </div>
                <ArrowRight2 size="14" color="#637381" />
              </Button>
            )}
            <div className="mt-4 flex flex-col gap-1">
              {(isAuthenticated ? listMenu : listMenuNotLogin).map(
                (item, index) => (
                  <Button
                    key={index}
                    className={clsx(
                      "bg-transparent px-3 h-11 w-full justify-start rounded-[10px] shadow-none text-sm font-medium text-secondary",
                      item.href &&
                        pathname === item.href &&
                        "text-primary-main bg-primary-main/8",
                    )}
                    onClick={item.onClick}
                  >
                    {item.label}
                  </Button>
                ),
              )}
            </div>
          </div>
        )}
        {isAuthenticated ? (
          <Button
            onClick={() => {
              signOut();
              setOpen(false);
            }}
            variant="default"
            className="bg-error-main/16 mx-3 mb-6 h-10 text-error-main px-4 py-1.5 rounded-[10px]"
          >
            {t.mobileMenu.logout}
          </Button>
        ) : (
          <DrawerFooter className="mb-6">
            <Button variant="ghost" className="h-10" onClick={() => setOpen(false)}>
              <Link href={Routes.login}>{t.mobileMenu.login}</Link>
            </Button>
            <Button
              variant="default"
              className="bg-primary-main h-10 shadow-md text-white px-4 py-1.5 rounded-[10px]"
              onClick={() => setOpen(false)}
            >
              <Link href={Routes.login} className="text-white">
                {t.nav.startFree}
              </Link>
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};
