import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../lib/api";
import type { CartResponse } from "../lib/types";

export const cartQueryKey = ["cart"] as const;

export function useCart() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: cartQueryKey,
    queryFn: getCart,
    enabled: isAuthenticated,
  });
}

// Writes the fresh CartResponse straight into the cache so the header badge and
// the cart page stay in sync without an extra round-trip.
function useCartMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<CartResponse>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      queryClient.setQueryData(cartQueryKey, data);
    },
  });
}

export function useAddToCart() {
  return useCartMutation((variables: { productId: string; cantidad: number }) =>
    addCartItem(variables.productId, variables.cantidad),
  );
}

export function useUpdateCartItem() {
  return useCartMutation(
    (variables: { productId: string; cantidad: number }) =>
      updateCartItem(variables.productId, variables.cantidad),
  );
}

export function useRemoveCartItem() {
  return useCartMutation((productId: string) => removeCartItem(productId));
}

export function useClearCart() {
  return useCartMutation(() => clearCart());
}
