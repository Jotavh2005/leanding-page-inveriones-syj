import orange from '../assets/cubreme-multiuso-naranja.webp';
import blue from '../assets/cubreme-multiuso-azul.webp';
import red from '../assets/cubreme-multiuso-rojo.webp';
import yellow from '../assets/cubreme-multiuso-amarillo.webp';
import white from '../assets/cubreme-multiuso-blanco.webp';
import black from '../assets/cubreme-multiuso-negro.webp';
import sealer from '../assets/cubreme-sellador-catalizador.webp';
import kit from '../assets/kit-efecto-pintura-gris.webp';
import flakes from '../assets/flakes.webp';
import applicator from '../assets/aplicador.webp';

type Product = {
	id: string;
	name: string;
	line: string;
	image?: ImageMetadata;
	tone: string;
	price?: string;
	description: string;
	facts?: string[];
};

const paintColors = [
	{ id: 'naranja', name: 'Terracota', image: orange, tone: 'peach' },
	{ id: 'azul', name: 'Azul', image: blue, tone: 'blue' },
	{ id: 'rojo', name: 'Rojo', image: red, tone: 'rose' },
	{ id: 'amarillo', name: 'Amarillo', image: yellow, tone: 'gold' },
	{ id: 'blanco', name: 'Blanco', image: white, tone: 'stone' },
	{ id: 'negro', name: 'Negro', image: black, tone: 'sage' },
];

const paintProducts: Product[] = paintColors.map((color) => ({
	...color,
	id: 'efecto-' + color.id,
	line: 'Cúbreme Efecto Pintura',
	price: 'US$ 8,50',
	description: 'Cera de color que pinta y renueva el aspecto del piso. El acabado de Efecto Pintura es sin brillo.',
	facts: [
		'Para cemento rústico, cemento pulido y caico.',
		'Rinde de 12 a 14 m² en cemento rústico y de 18 a 20 m² en cemento pulido y caico.',
		'Suele secar en 30 a 60 minutos, según las condiciones del área.',
		'Se aplica directamente, sin mezclar, con el aplicador de esponja.',
		'Evita las ceras de color sobre granito.',
	],
}));

export const products: Product[] = [
	...paintProducts,
	{
		id: 'sellador',
		name: 'Sellador / Catalizador',
		line: 'Cúbreme',
		image: sealer,
		tone: 'blue',
		price: 'US$ 8,50',
		description: 'Sellador para pisos de caico y cemento pulido.',
		facts: ['Rinde 50 m².', 'Puede aplicarse con un lampazo húmedo. Usa el producto sin mezclar con aditivos.'],
	},
	{
		id: 'kit-gris',
		name: 'Kit Efecto Pintura gris',
		line: 'Cúbreme',
		image: kit,
		tone: 'stone',
		price: 'US$ 35,00',
		description: 'La presentación fotografiada reúne envases de Efecto Pintura, sellador/catalizador y flakes de resina.',
	},
	{
		id: 'flakes',
		name: 'Flakes de resina',
		line: 'Acabado decorativo',
		image: flakes,
		tone: 'blue',
		description: 'Hojuelas decorativas de resina epóxica incluidas en el kit Efecto Pintura gris.',
	},
	{
		id: 'aplicador',
		name: 'Aplicador de esponja',
		line: 'Accesorio',
		image: applicator,
		tone: 'peach',
		description: 'Esponja para extender la cera Efecto Pintura sobre el piso en una sola dirección.',
	},
	{
		id: 'restauradora',
		name: 'Cera restauradora',
		line: 'Cúbreme',
		tone: 'gold',
		price: 'US$ 7,50',
		description: 'Opción para añadir brillo tras aplicar Efecto Pintura en una superficie compatible.',
	},
	{
		id: 'abrillantadora',
		name: 'Cera abrillantadora',
		line: 'Para granito',
		tone: 'sage',
		description: 'La opción indicada para abrillantar pisos de granito. Evita las ceras de color en esta superficie.',
	},
];

export const heroProducts = [paintProducts[0], paintProducts[1], paintProducts[2]];

export const floors = [
	{
		id: 'rustico',
		name: 'Cemento rústico',
		note: 'Efecto Pintura aporta color al cemento rústico. Usa el aplicador de esponja para extender el producto.',
		recommendations: [
			{ productId: 'efecto-naranja', name: 'Efecto Pintura', detail: 'Pinta el piso · 12–14 m²' },
		],
	},
	{
		id: 'pulido',
		name: 'Cemento pulido',
		note: 'Efecto Pintura aporta color al piso. El sellador/catalizador también puede aplicarse en cemento pulido.',
		recommendations: [
			{ productId: 'efecto-azul', name: 'Efecto Pintura', detail: 'Pinta el piso · 18–20 m²' },
			{ productId: 'sellador', name: 'Sellador / Catalizador', detail: 'Sella el piso · 50 m²' },
		],
	},
	{
		id: 'caico',
		name: 'Caico',
		note: 'Efecto Pintura aporta color al caico. El sellador/catalizador también es compatible con esta superficie.',
		recommendations: [
			{ productId: 'efecto-rojo', name: 'Efecto Pintura', detail: 'Pinta el piso · 18–20 m²' },
			{ productId: 'sellador', name: 'Sellador / Catalizador', detail: 'Sella el piso · 50 m²' },
		],
	},
	{
		id: 'granito',
		name: 'Granito',
		note: 'En granito usa únicamente cera abrillantadora. Evita aplicar ceras de color.',
		recommendations: [
			{ productId: 'abrillantadora', name: 'Cera abrillantadora', detail: 'Da brillo al granito' },
		],
	},
];

export const steps = [
	{ name: 'Prepara el piso', text: 'Deja el piso muy limpio. Si es posible, límpialo con desengrasante y espera a que se seque por completo.' },
	{ name: 'Agita y aplica por zonas', text: 'Agita bien el envase. Vierte un poco de producto directamente sobre la zona que vas a trabajar y vuelve a agitar el envase durante la aplicación.' },
	{ name: 'Extiende en una dirección', text: 'Pasa el aplicador de esponja en una sola dirección. Trabaja por tramos pequeños para que el producto no se seque antes de extenderlo.' },
	{ name: 'Deja secar', text: 'El secado suele tomar de 30 a 60 minutos, según las condiciones del área.' },
];
