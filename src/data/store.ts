type Store = {
	address?: string;
	hours?: string;
	directions?: string;
	mapEmbed?: string;
	contact?: { label: string; href: string };
	story?: string;
	photos?: { src: string; alt: string }[];
	demo?: { src: string; poster?: string; captions: string };
};

export const store: Store = {};
