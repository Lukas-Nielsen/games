import { ComponentType, useEffect, useState } from "react";
import { useParams } from "react-router";

type PageMap = Record<string, () => Promise<{ default: ComponentType<any> }>>;

const pageMap: PageMap = {
	kniffel: () => import("./pages/Kniffel"),
	"kniffel-extreme": () => import("./pages/KniffelExtreme"),
	wizard: () => import("./pages/Wizard"),
	"uno-zero": () => import("./pages/UnoZero"),
};

export const PageSwitch = () => {
	const { game } = useParams<{ game?: string }>();
	const [Component, setComponent] = useState<ComponentType<any> | null>(null);

	useEffect(() => {
		if (!game) {
			setComponent(null);
			return;
		}
		if (!Object.prototype.hasOwnProperty.call(pageMap, game)) {
			setComponent(null);
			return;
		}
		const loader = pageMap[game];
		if (typeof loader !== "function") {
			setComponent(null);
			return;
		}
		let cancelled = false;
		void loader().then((mod) => {
			if (!cancelled) setComponent(() => mod.default);
		});
		return () => {
			cancelled = true;
		};
	}, [game]);

	return Component ? <Component /> : null;
};

export default PageSwitch;
