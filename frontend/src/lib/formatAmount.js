const amountFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatAmount(value) {
  return amountFormatter.format(Number(value) || 0);
}

export default formatAmount;
