import { HashRouter, Navigate, Route, Routes } from "react-router";

import { Layout } from "./Layout";
import { GameNotFound, PageSwitch } from "./PageSwitch";

const Main = () => {
	return (
		<HashRouter>
			<Routes>
				<Route path="/" element={<Layout />}>
					<Route index element={<Navigate to="/kniffel" replace />} />
					<Route path=":game" element={<PageSwitch />} />
					<Route path="*" element={<GameNotFound />} />
				</Route>
			</Routes>
		</HashRouter>
	);
};

export default Main;
