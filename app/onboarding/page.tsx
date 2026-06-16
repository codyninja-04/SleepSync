import { redirect } from 'next/navigation';

// Onboarding entry — just kicks off the step flow. Keeping it as its own route
// means we can later add a welcome screen here without touching the steps.
export default function OnboardingEntry() {
  redirect('/onboarding/steps/job');
}
