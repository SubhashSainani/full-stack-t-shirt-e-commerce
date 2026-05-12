import { addCartItem, updateCartItem } from '../src/services/cart.service';

const cart = { id: 'cart_1', userId: 'user_1', items: [] };

const buildDb = (variantStock = 10) => {
  const db = {
    cart: {
      findUnique: jest.fn().mockResolvedValue(cart),
      create: jest.fn().mockResolvedValue(cart)
    },
    productVariant: {
      findUnique: jest.fn().mockResolvedValue({ id: 'variant_1', stock: variantStock })
    },
    cartItem: {
      upsert: jest.fn().mockResolvedValue({ id: 'item_1' }),
      findFirst: jest.fn().mockResolvedValue({ id: 'item_1', cartId: cart.id, variant: { stock: variantStock } }),
      update: jest.fn().mockResolvedValue({ id: 'item_1' }),
      delete: jest.fn().mockResolvedValue({ id: 'item_1' })
    }
  };
  return db as never;
};

describe('cart service', () => {
  it('upserts a cart item when stock is available', async () => {
    const db = buildDb();
    await addCartItem(db, { userId: 'user_1', variantId: 'variant_1', quantity: 2 });
    expect((db as any).cartItem.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { cartId_variantId: { cartId: cart.id, variantId: 'variant_1' } }
      })
    );
  });

  it('rejects quantities above available stock', async () => {
    const db = buildDb(1);
    await expect(addCartItem(db, { userId: 'user_1', variantId: 'variant_1', quantity: 2 })).rejects.toMatchObject({
      code: 'INSUFFICIENT_STOCK'
    });
  });

  it('deletes an item when quantity is set to zero', async () => {
    const db = buildDb();
    await updateCartItem(db, { userId: 'user_1', itemId: 'item_1', quantity: 0 });
    expect((db as any).cartItem.delete).toHaveBeenCalledWith({ where: { id: 'item_1' } });
  });
});

