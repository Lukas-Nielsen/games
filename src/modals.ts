import { NewGame as Flip7NewGame } from "./pages/Flip7/NewGame";
import { NewGame as KniffelNewGame } from "./pages/Kniffel/NewGame";
import { NewGame as KniffelExtremeNewGame } from "./pages/KniffelExtreme/NewGame";
import { NewGame as SeventySevenNewGame } from "./pages/SeventySeven/NewGame";
import { NewGame as SkyjoNewGame } from "./pages/Skyjo/NewGame";
import { NewGame as UnoFlipNewGame } from "./pages/UnoFlip/NewGame";
import { NewGame as UnoZeroNewGame } from "./pages/UnoZero/NewGame";
import { NewGame as WizardNewGame } from "./pages/Wizard/NewGame";

export const modals = {
	"kniffel-new-game": KniffelNewGame,
	"kniffel-extreme-new-game": KniffelExtremeNewGame,
	"wizard-new-game": WizardNewGame,
	"uno-zero-new-game": UnoZeroNewGame,
	"flip-7-new-game": Flip7NewGame,
	"77-new-game": SeventySevenNewGame,
	"uno-flip-new-game": UnoFlipNewGame,
	"skyjo-new-game": SkyjoNewGame,
};

declare module "@mantine/modals" {
	export interface MantineModalsOverride {
		modals: typeof modals;
	}
}
