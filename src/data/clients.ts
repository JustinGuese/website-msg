/**
 * Organisations the principals delivered work for before Montclair. They are not
 * Montclair clients, so the label above the logos must keep saying that.
 * White versions of the logos live in public/logos/.
 */
const logo = (name: string, file: string, width: number, height: number) => ({
  name,
  logo: { src: `/logos/${file}.png`, width, height },
});

export const clients = [
  logo('BMW', 'bmw', 112, 112),
  logo('Hewlett Packard Enterprise', 'hpe', 268, 112),
  logo('Volkswagen', 'vw', 112, 112),
  logo('Atruvia', 'atruvia', 360, 59),
  logo('Porsche Holding', 'porsche-holding', 360, 88),
  logo('Volksbank', 'volksbank', 168, 112),
  logo('Buchinger Wilhelmi', 'buchinger-wilhelmi', 360, 108),
  logo('Otto AI', 'ottoai', 102, 112),
  logo('Summ AI', 'summai', 360, 85),
];
