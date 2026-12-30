/**
 * Organisations the principals delivered work for before Montclair. They are not
 * Montclair clients, so the label above the logos must keep saying that.
 * White versions of the logos live in public/logos/, sized to fit 288x108
 * (twice the largest size the ring shows them at).
 */
const logo = (name: string, file: string, width: number, height: number) => ({
  name,
  logo: { src: `/logos/${file}.webp`, width, height },
});

export const clients = [
  logo('BMW', 'bmw', 108, 108),
  logo('Hewlett Packard Enterprise', 'hpe', 258, 108),
  logo('Volkswagen', 'vw', 108, 108),
  logo('Atruvia', 'atruvia', 288, 47),
  logo('Porsche Holding', 'porsche-holding', 288, 70),
  logo('Volksbank', 'volksbank', 162, 108),
  logo('Buchinger Wilhelmi', 'buchinger-wilhelmi', 288, 86),
  logo('Otto AI', 'ottoai', 98, 108),
  logo('Summ AI', 'summai', 288, 68),
];
