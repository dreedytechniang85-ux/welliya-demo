export function calculerMontantsTiersPayant(
  montantTotal: number,
  tauxCouverture: number,
) {
  const montantCouvert = Math.round(montantTotal * (tauxCouverture / 100));
  const montantPatient = Math.max(0, montantTotal - montantCouvert);

  return {
    montantTotal,
    tauxCouverture,
    montantCouvert,
    montantPatient,
  };
}
