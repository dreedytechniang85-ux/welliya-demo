"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Heart,
  Video,
  Search,
  Users,
  ClipboardList,
  Pill,
  Calendar,
  Building2,
  AlertTriangle,
  Package,
  BarChart3,
  Boxes,
  Receipt,
  PackageCheck,
  Stethoscope,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  Menu,
  X,
  Briefcase,
  UserCircle,
  Inbox,
  ShieldPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { PORTALS } from "@/lib/config";
import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { databases, client } from "@/lib/appwrite";
import { DB_ID } from "@/lib/constants/db";
import { COLLECTIONS } from "@/lib/constants/collections";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  FileText,
  CreditCard,
  Heart,
  Video,
  Search,
  Users,
  ClipboardList,
  Pill,
  Calendar,
  Building2,
  AlertTriangle,
  Package,
  BarChart3,
  Boxes,
  Receipt,
  PackageCheck,
  Stethoscope,
  Shield,
  Settings,
  Briefcase,
  UserCircle,
  Inbox,
  ShieldPlus,
};

export function Sidebar() {
  const [pendingCount, setPendingCount] = useState(0);
  const [pecPendingCount, setPecPendingCount] = useState(0);
  const [ordonnancesCount, setOrdonnancesCount] = useState(0);
  const [tiersPayantCount, setTiersPayantCount] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user || user.role !== "assureur") {
      setPendingCount(0);
      return;
    }

    const fetchPending = async () => {
      try {
        const res = await databases.listDocuments(DB_ID, COLLECTIONS.USERS);
        const pending = res.documents.filter((u: any) => !u.actif).length;
        setPendingCount(pending);
      } catch (err) {
        console.error("Erreur chargement comptes en attente :", err);
      }
    };

    fetchPending();

    const unsubscribe = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.USERS}.documents`,
      () => {
        fetchPending();
      },
    );

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "assureur") {
      setPecPendingCount(0);
      return;
    }

    const fetchPecPending = async () => {
      try {
        const res = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.PRISES_EN_CHARGE,
        );

        const pending = res.documents.filter((doc: any) => {
          const belongsToAssureur = doc.assureurId === user.id;
          const isPending = ["en_attente", "en_etude"].includes(doc.statut);
          return belongsToAssureur && isPending;
        }).length;

        setPecPendingCount(pending);
      } catch (err) {
        console.error("Erreur chargement demandes PEC en attente :", err);
      }
    };

    fetchPecPending();

    const unsubscribe = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.PRISES_EN_CHARGE}.documents`,
      () => {
        fetchPecPending();
      },
    );

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "pharmacien") {
      setOrdonnancesCount(0);
      return;
    }

    const fetchOrdonnancesPending = async () => {
      try {
        const res = await databases.listDocuments(
          DB_ID,
          COLLECTIONS.ORDONNANCES,
        );

        const pending = res.documents.filter((doc: any) => {
          const sameOrganisation =
            !user.organisationId || doc.organisationId === user.organisationId;

          return doc.statut === "emise" && sameOrganisation;
        }).length;

        setOrdonnancesCount(pending);
      } catch (err) {
        console.error("Erreur chargement ordonnances en attente :", err);
      }
    };

    fetchOrdonnancesPending();

    const unsubscribe = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.ORDONNANCES}.documents`,
      () => {
        fetchOrdonnancesPending();
      },
    );

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "pharmacien") {
      setTiersPayantCount(0);
      return;
    }

    const fetchTiersPayantPending = async () => {
      try {
        const [facturesRes, pecRes] = await Promise.all([
          databases.listDocuments(DB_ID, COLLECTIONS.FACTURES_TIERS_PAYANT),
          databases.listDocuments(DB_ID, COLLECTIONS.PRISES_EN_CHARGE),
        ]);

        const factures = facturesRes.documents.filter((doc: any) => {
          const sameOrganisation =
            !user.organisationId || doc.organisationId === user.organisationId;

          return (
            sameOrganisation &&
            doc.statut !== "payee" &&
            doc.statut !== "rejetee"
          );
        });

        const pecMap = new Map<string, any>();
        for (const pec of pecRes.documents as any[]) {
          if (pec.factureId) {
            pecMap.set(pec.factureId, pec);
          }
        }

        const pending = factures.filter((facture: any) => {
          const factureId = facture.$id || facture.id;
          const pec = pecMap.get(factureId);

          if (!pec) {
            return (facture.soldeAssureur || 0) > 0;
          }

          return !["rejetee", "remboursee"].includes(pec.statut);
        }).length;

        setTiersPayantCount(pending);
      } catch (err) {
        console.error("Erreur chargement dossiers tiers payant :", err);
      }
    };

    fetchTiersPayantPending();

    const unsubscribeFactures = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.FACTURES_TIERS_PAYANT}.documents`,
      () => {
        fetchTiersPayantPending();
      },
    );

    const unsubscribePec = client.subscribe(
      `databases.${DB_ID}.collections.${COLLECTIONS.PRISES_EN_CHARGE}.documents`,
      () => {
        fetchTiersPayantPending();
      },
    );

    return () => {
      unsubscribeFactures();
      unsubscribePec();
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
    } finally {
      setMobileOpen(false);
      router.replace("/");
    }
  };

  if (!user) return null;

  const portal = PORTALS[user.role];

  const navItems = portal.navItems.map((item) => {
    if (user.role === "assureur") {
      if (item.href === "/admin" && pendingCount > 0) {
        return { ...item, badge: pendingCount };
      }

      if (item.href === "/assureur/demandes" && pecPendingCount > 0) {
        return { ...item, badge: pecPendingCount };
      }
    }

    if (user.role === "pharmacien") {
      if (item.href === "/pharmacien/ordonnances" && ordonnancesCount > 0) {
        return { ...item, badge: ordonnancesCount };
      }

      if (item.href === "/pharmacien/tiers-payant" && tiersPayantCount > 0) {
        return { ...item, badge: tiersPayantCount };
      }
    }

    return item;
  });

  const portalColors: Record<string, string> = {
    assure: "border-portal-assure",
    medecin: "border-portal-medecin",
    assureur: "border-portal-assureur",
    pharmacien: "border-portal-pharmacien",
    entreprise: "border-portal-entreprise",
    patient_libre: "border-portal-patient-libre",
  };

  const portalBg: Record<string, string> = {
    assure: "bg-portal-assure/10 text-portal-assure",
    medecin: "bg-portal-medecin/10 text-portal-medecin",
    assureur: "bg-portal-assureur/10 text-portal-assureur",
    pharmacien: "bg-portal-pharmacien/10 text-portal-pharmacien",
    entreprise: "bg-portal-entreprise/10 text-portal-entreprise",
    patient_libre: "bg-portal-patient-libre/10 text-portal-patient-libre",
  };

  const portalActiveBg: Record<string, string> = {
    assure: "bg-portal-assure text-white",
    medecin: "bg-portal-medecin text-white",
    assureur: "bg-portal-assureur text-white",
    pharmacien: "bg-portal-pharmacien text-white",
    entreprise: "bg-portal-entreprise text-white",
    patient_libre: "bg-portal-patient-libre text-white",
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div
        className={cn(
          "flex items-center h-16 px-4 border-b",
          portalColors[user.role],
        )}
      >
        <Logo size="sm" showText={!collapsed} />
        {!collapsed && (
          <span
            className={cn(
              "ml-auto text-xs font-medium px-2 py-1 rounded-full",
              portalBg[user.role],
            )}
          >
            {portal.label.replace("Espace ", "")}
          </span>
        )}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = ICONS[item.icon] || LayoutDashboard;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? portalActiveBg[user.role]
                  : "text-gray-600 hover:bg-gray-100",
                collapsed && "justify-center px-2",
              )}
            >
              <Icon className="h-5 w-5" />
              {!collapsed && <span>{item.label}</span>}

              {!collapsed && item.badge ? (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg",
            collapsed && "justify-center px-0",
          )}
        >
          <Avatar className="h-9 w-9">
            <AvatarFallback
              className={cn(portalBg[user.role], "text-sm font-semibold")}
            >
              {user.prenom[0]}
              {user.nom[0]}
            </AvatarFallback>
          </Avatar>

          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user.prenom} {user.nom}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          )}
        </div>

        <div
          className={cn(
            "flex gap-2 mt-2",
            collapsed && "flex-col items-center",
          )}
        >
          <Button variant="ghost" size="sm" className="flex-1 justify-start">
            <Settings className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Paramètres</span>}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="flex-1 justify-start text-red-500 hover:bg-red-50"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Déconnexion</span>}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border rounded"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X /> : <Menu />}
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "lg:hidden fixed w-72 bg-white z-50 h-screen transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <SidebarContent />
      </aside>

      <aside
        className={cn(
          "hidden lg:flex flex-col bg-white border-r h-screen relative",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <SidebarContent />

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 bg-white border rounded-full p-1"
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </aside>
    </>
  );
}
