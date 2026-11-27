import { z } from 'zod';

/** Three base64url segments separated by dots. */
const jwt = z.string().regex(/^[\w-]+\.[\w-]+\.[\w-]+$/, 'expected a JWT');
const isoDate = z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'expected a date');

export const ErrorResponseSchema = z.object({
  message: z.string().min(1),
});

export const LoginResponseSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.string(),
  image: z.url(),
  accessToken: jwt,
  refreshToken: jwt,
});

export const UserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  age: z.number().int().nonnegative(),
  gender: z.string(),
  image: z.url(),
  role: z.string(),
});

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string(),
  category: z.string().min(1),
  price: z.number().nonnegative(),
  discountPercentage: z.number().min(0).max(100),
  rating: z.number().min(0).max(5),
  stock: z.number().int().nonnegative(),
  tags: z.array(z.string()),
  brand: z.string().optional(),
  thumbnail: z.url(),
  images: z.array(z.url()),
});

export const ProductListSchema = z.object({
  products: z.array(ProductSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
});

/** `select=title,price` returns only the id plus the selected fields. */
export const SelectedProductListSchema = ProductListSchema.extend({
  products: z.array(ProductSchema.pick({ id: true, title: true, price: true }).strict()),
});

/** PUT returns a reduced projection of the product (no tags, reviews, meta, ...). */
export const UpdatedProductSchema = ProductSchema.pick({
  id: true,
  title: true,
  description: true,
  category: true,
  price: true,
  discountPercentage: true,
  rating: true,
  stock: true,
  brand: true,
  thumbnail: true,
  images: true,
});

export const DeletedProductSchema = ProductSchema.extend({
  isDeleted: z.literal(true),
  deletedOn: isoDate,
});
