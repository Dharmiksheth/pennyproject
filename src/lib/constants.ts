import type { Category } from '@/lib/types';
import { 
  ShoppingCart, 
  Lightbulb, 
  Ticket, 
  Plane, 
  Home, 
  MoreHorizontal,
  CircleDollarSign
} from 'lucide-react';

export const CATEGORIES: Category[] = [
  { value: 'salary', label: 'Salary', icon: CircleDollarSign },
  { value: 'groceries', label: 'Groceries', icon: ShoppingCart },
  { value: 'rent', label: 'Rent', icon: Home },
  { value: 'utilities', label: 'Utilities', icon: Lightbulb },
  { value: 'entertainment', label: 'Entertainment', icon: Ticket },
  { value: 'travel', label: 'Travel', icon: Plane },
  { value: 'other', label: 'Other', icon: MoreHorizontal },
];

export const findCategory = (value: string): Category | undefined => 
  CATEGORIES.find(c => c.value.toLowerCase() === value.toLowerCase() || c.label.toLowerCase() === value.toLowerCase());

export const getCategoryIcon = (value: string): React.ComponentType<{ className?: string }> => {
  const category = findCategory(value);
  return category ? category.icon : MoreHorizontal;
};
