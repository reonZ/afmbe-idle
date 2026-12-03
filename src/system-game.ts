import { ResolvableNumberField } from "fields";
import { TaskRoll } from "roll";
import type { GameSettings } from "settings";

const systemGame = {
    activeEffect: {
        resolvable: new ResolvableNumberField(),
    },
    settings: {} as GameSettings,
    TaskRoll: TaskRoll,
};

export default systemGame;
