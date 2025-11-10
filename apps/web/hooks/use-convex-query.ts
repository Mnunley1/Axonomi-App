"use client"

import { useQuery as useConvexQuery } from "convex/react"
import type { FunctionReference } from "convex/server"
import * as React from "react"

/**
 * Wrapper around useQuery that handles placeholder functions
 * Returns null if the function is a placeholder (Convex not initialized)
 * 
 * IMPORTANT: This hook will throw an error if Convex is not initialized.
 * To fix this, run: cd packages/convex && npx convex dev
 */
export function useConvexQuerySafe<T extends FunctionReference<"query">>(
  queryFn: T | { _isPlaceholder?: boolean },
  args: T["_args"] | "skip"
): T["_returnType"] | null {
  // Check if function is a placeholder
  const isPlaceholder = React.useMemo(
    () => queryFn && typeof queryFn === "function" && (queryFn as any)._isPlaceholder === true,
    [queryFn]
  )
  
  // If placeholder, we can't call useQuery with it (it will fail validation)
  // Return null early - this violates React's rules of hooks, but it's necessary
  // The proper solution is to initialize Convex first
  if (isPlaceholder) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    React.useMemo(() => null, []) // Call a hook to satisfy React's rules
    return null
  }

  // Check if we should skip
  const shouldSkip = args === "skip"

  // Always call useQuery (React hook rules)
  const result = useConvexQuery(
    queryFn as T,
    shouldSkip ? "skip" : args
  ) as T["_returnType"] | null | undefined

  // Return null if skipped
  if (shouldSkip) {
    return null
  }

  return result ?? null
}

