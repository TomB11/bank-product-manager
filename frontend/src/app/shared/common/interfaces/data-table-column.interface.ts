import { TranslationKey } from '../types/translation-key.type';

export interface DataTableColumn<T> {
  label: string;
  labelKey?: TranslationKey;
  value: (row: T) => string;
  kind?: 'text' | 'status' | 'date' | 'avatar';
  width?: string;
}
