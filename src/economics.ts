// Count one paid visit per guest. Discounts apply even when a guest would have come anyway.
export function calculate([days, daily, check, margin, attributed, displaced, discount, spend]: number[]) {
  const base = days * daily * check;
  const additional = attributed * (1 - displaced / 100);
  const gross = additional * check;
  const concessions = attributed * discount;
  const unit = check * margin / 100 * (1 - displaced / 100) - discount;
  const required = unit > 1e-8 ? Math.max(0, Math.ceil(spend / unit - 1e-9)) : null;
  return {
    base,
    scenario: base + gross - concessions,
    delta: gross - concessions,
    additional,
    unit,
    net: gross * margin / 100 - concessions - spend,
    required,
    acquisition: additional > 0 ? (spend + concessions) / additional : null,
  };
}

const currency = new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 2 });
export function figures(values: number[]) {
  const { base, scenario, delta, additional, unit, net, required, acquisition } = calculate(values);
  const fmt = (n: number) => currency.format(n) + ' BYN';
  return [fmt(base), fmt(scenario), fmt(delta), currency.format(additional), fmt(unit), fmt(net),
    required === null ? 'Нет положительного вклада' : currency.format(required),
    acquisition === null ? 'Нет новых визитов' : fmt(acquisition)];
}
