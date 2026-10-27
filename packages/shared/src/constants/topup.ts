export const TOPUP_SUPPLIER_KINDS = {
  MARKETPLACE: "MARKETPLACE",
  SELF_OPERATED: "SELF_OPERATED",
} as const;

export type TopUpSupplierKind =
  (typeof TOPUP_SUPPLIER_KINDS)[keyof typeof TOPUP_SUPPLIER_KINDS];

export const TopUpSupplierKindList = Object.values(TOPUP_SUPPLIER_KINDS) as [
  TopUpSupplierKind,
  ...TopUpSupplierKind[],
];

export const TOPUP_SUPPLIER_KIND_LABELS: Record<TopUpSupplierKind, string> = {
  MARKETPLACE: "Marketplace",
  SELF_OPERATED: "Compra propia",
};

export const TOPUP_SKU_KINDS = {
  POKECOINS: "POKECOINS",
  BATTLE_PASS: "BATTLE_PASS",
  POKEMON_STORAGE: "POKEMON_STORAGE",
  ITEM_BAG: "ITEM_BAG",
  EVENT_TICKET: "EVENT_TICKET",
  GO_PASS_DELUXE: "GO_PASS_DELUXE",
  OTHER: "OTHER",
} as const;

export type TopUpSkuKind =
  (typeof TOPUP_SKU_KINDS)[keyof typeof TOPUP_SKU_KINDS];

export const TopUpSkuKindList = Object.values(TOPUP_SKU_KINDS) as [
  TopUpSkuKind,
  ...TopUpSkuKind[],
];

export const TOPUP_SKU_KIND_LABELS: Record<TopUpSkuKind, string> = {
  POKECOINS: "PokéMonedas",
  BATTLE_PASS: "Pase de batalla",
  POKEMON_STORAGE: "Almacenamiento Pokémon",
  ITEM_BAG: "Almacenamiento de bolsa",
  EVENT_TICKET: "Ticket de evento",
  GO_PASS_DELUXE: "Pase Go Deluxe",
  OTHER: "Otro",
};

export const TOPUP_ORDER_STATUSES = {
  PENDING: "PENDING",
  DELIVERED: "DELIVERED",
  FAILED: "FAILED",
} as const;

export type TopUpOrderStatus =
  (typeof TOPUP_ORDER_STATUSES)[keyof typeof TOPUP_ORDER_STATUSES];

export const TopUpOrderStatusList = Object.values(TOPUP_ORDER_STATUSES) as [
  TopUpOrderStatus,
  ...TopUpOrderStatus[],
];

export const TOPUP_ORDER_STATUS_LABELS: Record<TopUpOrderStatus, string> = {
  PENDING: "Pendiente",
  DELIVERED: "Entregado",
  FAILED: "Falló",
};

export const TOPUP_PLATFORM = "pokemon-go" as const;

export const TOPUP_ORDERS_MAX_PAGE_SIZE = 50 as const;
