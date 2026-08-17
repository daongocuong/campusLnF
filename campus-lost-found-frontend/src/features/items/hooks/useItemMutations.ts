import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  closeItem,
  createItem,
  resolveItem,
  updateItem,
  uploadItemImage,
} from "@/features/items/api/itemApi";
import type {
  CreateItemRequest,
  UpdateItemRequest,
} from "@/features/items/types/item.types";

function useInvalidateItems() {
  const queryClient = useQueryClient();

  return (itemId?: number | string) => {
    void queryClient.invalidateQueries({ queryKey: ["items", "feed"] });
    void queryClient.invalidateQueries({ queryKey: ["items", "my"] });

    if (itemId !== undefined) {
      void queryClient.invalidateQueries({
        queryKey: ["items", "detail", String(itemId)],
      });
    }
  };
}

export function useCreateItem() {
  const invalidateItems = useInvalidateItems();

  return useMutation({
    mutationFn: (request: CreateItemRequest) => createItem(request),
    onSuccess: (item) => invalidateItems(item.id),
  });
}

export function useUpdateItem(itemId: number | string) {
  const invalidateItems = useInvalidateItems();

  return useMutation({
    mutationFn: (request: UpdateItemRequest) => updateItem(itemId, request),
    onSuccess: (item) => invalidateItems(item.id),
  });
}

export function useUploadItemImage() {
  const invalidateItems = useInvalidateItems();

  return useMutation({
    mutationFn: ({ file, itemId }: { file: File; itemId: number | string }) =>
      uploadItemImage(itemId, file),
    onSuccess: (_image, variables) => invalidateItems(variables.itemId),
  });
}

export function useResolveItem() {
  const invalidateItems = useInvalidateItems();

  return useMutation({
    mutationFn: (itemId: number | string) => resolveItem(itemId),
    onSuccess: (item) => invalidateItems(item.id),
  });
}

export function useCloseItem() {
  const invalidateItems = useInvalidateItems();

  return useMutation({
    mutationFn: (itemId: number | string) => closeItem(itemId),
    onSuccess: (item) => invalidateItems(item.id),
  });
}
