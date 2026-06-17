/**
 * Claim-process steps by insurance type. In the Indian market the claim journey
 * is broadly standardised per category, so we derive it from the policy type
 * rather than duplicating the same steps across every record in the catalogue.
 */
import type { InsuranceType } from "@/types/policy";

const CASHLESS_HEALTH = [
  "Intimate the insurer within 24–48 hours of hospitalisation",
  "Show your health card at a network hospital's TPA desk",
  "Hospital sends pre-authorisation request to the insurer",
  "Insurer settles approved amount directly with the hospital",
];

const TERM_LIFE = [
  "Nominee intimates the insurer and gets a claim reference",
  "Submit the death certificate, policy document and nominee KYC",
  "Insurer verifies the claim and any policy conditions",
  "Approved sum assured is paid out to the registered nominee",
];

const MOTOR = [
  "Report the incident and note the claim reference number",
  "Take the vehicle to a network garage for inspection",
  "Surveyor assesses the damage and approves the estimate",
  "Cashless repair settled with the garage, or reimbursed to you",
];

const TRAVEL = [
  "Call the 24x7 global assistance helpline immediately",
  "Share the policy number and details of the emergency",
  "Retain all bills, reports and the police/loss report",
  "Submit the claim on return; insurer reimburses eligible costs",
];

const HOME = [
  "Notify the insurer and the police (for theft/burglary) promptly",
  "Document the loss with photographs and an inventory",
  "Surveyor inspects the property and assesses the loss",
  "Insurer approves and settles the claim per the policy terms",
];

const PROCESS_BY_TYPE: Record<InsuranceType, string[]> = {
  Health: CASHLESS_HEALTH,
  "Term Life": TERM_LIFE,
  Car: MOTOR,
  "Two-Wheeler": MOTOR,
  Travel: TRAVEL,
  Home: HOME,
};

export function getClaimProcess(type: InsuranceType): string[] {
  return PROCESS_BY_TYPE[type];
}
