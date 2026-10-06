import { FINANCE_PLATFORMS, type FinancePlatform } from "./finance";

export const PLATFORM_FAMILIES = {
  STREAMING: "STREAMING",
  AI: "AI",
  DESIGN: "DESIGN",
  VIDEO: "VIDEO",
  AUTOMATION: "AUTOMATION",
} as const;

export type PlatformFamily =
  (typeof PLATFORM_FAMILIES)[keyof typeof PLATFORM_FAMILIES];

export const PlatformFamilyList = Object.values(PLATFORM_FAMILIES) as [
  PlatformFamily,
  ...PlatformFamily[],
];

export const PLATFORM_FAMILY_LABELS: Record<PlatformFamily, string> = {
  STREAMING: "Streaming",
  AI: "IA",
  DESIGN: "Diseño",
  VIDEO: "Video",
  AUTOMATION: "Automatización",
};

export const PLATFORM_TOOL_FAMILIES = [
  PLATFORM_FAMILIES.AI,
  PLATFORM_FAMILIES.DESIGN,
  PLATFORM_FAMILIES.VIDEO,
  PLATFORM_FAMILIES.AUTOMATION,
] as const;

export const PLATFORM_MENUS = {
  STREAMING: "streaming",
  TOOLS: "tools",
} as const;

export type PlatformMenu = (typeof PLATFORM_MENUS)[keyof typeof PLATFORM_MENUS];

export const PlatformMenuList = Object.values(PLATFORM_MENUS) as [
  PlatformMenu,
  ...PlatformMenu[],
];

export const PLATFORM_MENU_LABELS: Record<PlatformMenu, string> = {
  streaming: "Streaming",
  tools: "Herramientas",
};

export const PLATFORM_SUPPLIER_KINDS = {
  MARKETPLACE: "MARKETPLACE",
  SELF_OPERATED: "SELF_OPERATED",
} as const;

export type PlatformSupplierKind =
  (typeof PLATFORM_SUPPLIER_KINDS)[keyof typeof PLATFORM_SUPPLIER_KINDS];

export const PlatformSupplierKindList = Object.values(
  PLATFORM_SUPPLIER_KINDS,
) as [PlatformSupplierKind, ...PlatformSupplierKind[]];

export const PLATFORM_SUPPLIER_KIND_LABELS: Record<PlatformSupplierKind, string> =
  {
    MARKETPLACE: "Marketplace",
    SELF_OPERATED: "Compra directa",
  };

export const PLATFORM_ORDER_STATUSES = {
  ACTIVE: "ACTIVE",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
} as const;

export type PlatformOrderStatus =
  (typeof PLATFORM_ORDER_STATUSES)[keyof typeof PLATFORM_ORDER_STATUSES];

export const PlatformOrderStatusList = Object.values(
  PLATFORM_ORDER_STATUSES,
) as [PlatformOrderStatus, ...PlatformOrderStatus[]];

export const PLATFORM_ORDER_STATUS_LABELS: Record<PlatformOrderStatus, string> =
  {
    ACTIVE: "Activo",
    FAILED: "Falló",
    REFUNDED: "Reembolsado",
  };

export const PLATFORM_TRANSACTION_SOURCES = {
  SUPPLIER: "SUPPLIER",
  PERSONAL: "PERSONAL",
} as const;

export type PlatformTransactionSource =
  (typeof PLATFORM_TRANSACTION_SOURCES)[keyof typeof PLATFORM_TRANSACTION_SOURCES];

export const PlatformTransactionSourceList = Object.values(
  PLATFORM_TRANSACTION_SOURCES,
) as [PlatformTransactionSource, ...PlatformTransactionSource[]];

export const PLATFORM_TRANSACTION_SOURCE_LABELS: Record<
  PlatformTransactionSource,
  string
> = {
  SUPPLIER: "Número del proveedor",
  PERSONAL: "Código propio",
};

export const PLATFORM_ORDERS_MAX_PAGE_SIZE = 50 as const;
export const PLATFORM_DEFAULT_DURATION_DAYS = 30 as const;
export const PLATFORM_PRODUCT_CATEGORY = "PLATFORM" as const;

export function familiesForMenu(menu: PlatformMenu): readonly PlatformFamily[] {
  if (menu === PLATFORM_MENUS.STREAMING) {
    return [PLATFORM_FAMILIES.STREAMING];
  }
  return PLATFORM_TOOL_FAMILIES;
}

export function financePlatformForFamily(family: PlatformFamily): FinancePlatform {
  if (family === PLATFORM_FAMILIES.STREAMING) {
    return FINANCE_PLATFORMS.STREAMING;
  }
  return FINANCE_PLATFORMS.HERRAMIENTAS;
}
