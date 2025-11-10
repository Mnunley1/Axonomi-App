export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Onboarding layout doesn't include the sidebar
  return <>{children}</>
}

