"use client"

import { useMutation as useConvexMutation } from "convex/react"
import type { FunctionReference } from "convex/server"
import * as React from "react"

/**
 * Wrapper around useMutation that handles placeholder functions
 * Returns a safe mutation function that can be called even if Convex is not initialized
 * 
 * IMPORTANT: This hook will throw an error if Convex is not initialized.
 * To fix this, run: cd packages/convex && npx convex dev
 */
export function useConvexMutationSafe<T extends FunctionReference<"mutation">>(
  mutationFn: T | { _isPlaceholder?: boolean }
) {
  // Check if function is a placeholder
  const isPlaceholder = React.useMemo(
    () => mutationFn && typeof mutationFn === "function" && (mutationFn as any)._isPlaceholder === true,
    [mutationFn]
  )

  // Always call useMutation (React hook rules)
  const mutate = useConvexMutation(mutationFn as T)

  // Return a safe wrapper that checks for placeholder
  return React.useCallback(
    async (args: T["_args"]) => {
      if (isPlaceholder) {
        console.warn("Convex is not initialized. Mutation will not execute.")
        return null
      }
      return await mutate(args)
    },
    [isPlaceholder, mutate]
  )
}

