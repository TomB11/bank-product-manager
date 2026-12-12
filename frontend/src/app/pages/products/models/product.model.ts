export const PRODUCT_TYPES = [
  'SAVINGS',
  'INSURANCE',
  'CURRENT_ACCOUNT',
  'LOAN',
  'MORTGAGE',
  'CREDIT_CARD',
  'INVESTMENT',
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];
export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'DRAFT';

export interface Product {
  id: number;
  name: string;
  type: ProductType;
  description: string;
  interestRate: number | null;
  status: ProductStatus;
  createdAt: string;
}

export interface ProductRequest {
  name: string;
  type: ProductType;
  description: string;
  interestRate: number | null;
  status: ProductStatus;
}

export interface ProductStatusRequest {
  status: ProductStatus;
}
