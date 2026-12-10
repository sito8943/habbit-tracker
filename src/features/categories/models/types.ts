/** Category as stored by servers/habits (deleted rows are filtered out before use) */
export interface Category {
  id: number;
  clientId: string;
  /** 1-60 characters, trimmed */
  name: string;
  /** `#RRGGBB` */
  color: string;
  /** Font Awesome icon name (e.g. `heart-pulse`); kept as is, there is no picker yet */
  icon?: string;
  /** `CategoryPrefab.key` when added from a suggestion and not renamed: its name follows the language */
  prefabKey?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

/** A ready-made category the user can add with one click */
export interface CategoryPrefab {
  key: string;
  nameEn: string;
  nameEs: string;
  color: string;
  icon: string;
}
