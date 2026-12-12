import { Product } from '../../products/models/product.model';

export type CustomerStatus = 'ACTIVE' | 'INACTIVE';

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  status: CustomerStatus;
  createdAt: string;
  productIds: number[];
  products: Product[];
}

export interface CustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  productIds: number[];
  status: CustomerStatus;
}

